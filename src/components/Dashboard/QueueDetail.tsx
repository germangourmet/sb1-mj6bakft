import { useEffect, useState } from 'react';
import { ArrowLeft, Plus, Users, Clock, CheckCircle, XCircle, AlertCircle, Phone, Mail, QrCode, MessageCircle, Loader2, X } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import QRCodeModal from '../QRCodeModal';
import { sendWhatsAppNotification, generateWhatsAppReadyMessage } from '../../utils/notifications';

interface Customer {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  position: number;
  status: 'waiting' | 'serving' | 'completed' | 'cancelled';
  priority: 'normal' | 'high' | 'urgent';
  notes: string;
  joined_at: string;
}

interface Queue {
  id: string;
  name: string;
  color: string;
  description: string;
  is_active: boolean;
}

interface QueueSettings {
  public_url_slug: string;
  whatsapp_enabled: boolean;
}

interface QueueDetailProps {
  queueId: string;
  onBack: () => void;
}

export default function QueueDetail({ queueId, onBack }: QueueDetailProps) {
  const [queue, setQueue] = useState<Queue | null>(null);
  const [settings, setSettings] = useState<QueueSettings | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showQRModal, setShowQRModal] = useState(false);

  useEffect(() => {
    loadQueue();
    loadCustomers();
    loadSettings();

    const channel = supabase
      .channel(`queue-${queueId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'queue_customers',
          filter: `queue_id=eq.${queueId}`,
        },
        () => {
          loadCustomers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [queueId]);

  const loadQueue = async () => {
    const { data } = await supabase
      .from('queues')
      .select('*')
      .eq('id', queueId)
      .single();

    if (data) setQueue(data);
  };

  const loadSettings = async () => {
    const { data } = await supabase
      .from('queue_settings')
      .select('public_url_slug, whatsapp_enabled')
      .eq('queue_id', queueId)
      .maybeSingle();

    if (data) setSettings(data);
  };

  const loadCustomers = async () => {
    const { data } = await supabase
      .from('queue_customers')
      .select('*')
      .eq('queue_id', queueId)
      .order('position', { ascending: true });

    if (data) {
      setCustomers(data);
    }
    setLoading(false);
  };

  const updateCustomerStatus = async (customerId: string, status: Customer['status'], customer?: Customer) => {
    const updates: any = { status };

    if (status === 'serving') {
      updates.served_at = new Date().toISOString();

      if (settings?.whatsapp_enabled && customer?.phone && queue) {
        const message = generateWhatsAppReadyMessage(customer.name, queue.name);
        await sendWhatsAppNotification(customer.phone, message, customerId);
      }
    } else if (status === 'completed' || status === 'cancelled') {
      updates.completed_at = new Date().toISOString();
    }

    await supabase
      .from('queue_customers')
      .update(updates)
      .eq('id', customerId);
  };

  const getPriorityBadge = (priority: Customer['priority']) => {
    switch (priority) {
      case 'urgent':
        return 'badge-error';
      case 'high':
        return 'badge-warning';
      default:
        return 'badge-neutral';
    }
  };

  const waitingCustomers = customers.filter((c) => c.status === 'waiting');
  const servingCustomers = customers.filter((c) => c.status === 'serving');
  const completedToday = customers.filter((c) =>
    c.status === 'completed' &&
    new Date(c.joined_at).toDateString() === new Date().toDateString()
  ).length;

  if (loading || !queue) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-slate-900 dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
        <button
          onClick={onBack}
          className="btn-ghost p-2 self-start"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ backgroundColor: `${queue.color}15` }}
            >
              <Users className="w-5 h-5" style={{ color: queue.color }} />
            </div>
            <div className="min-w-0">
              <h1 className="page-title truncate">{queue.name}</h1>
              {queue.description && (
                <p className="text-slate-500 dark:text-slate-400 text-sm truncate">{queue.description}</p>
              )}
            </div>
          </div>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          {settings?.public_url_slug && (
            <button
              onClick={() => setShowQRModal(true)}
              className="btn-secondary"
            >
              <QrCode className="w-4 h-4" />
              <span className="hidden sm:inline">QR Code</span>
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-sky-100 dark:bg-sky-900/30 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-sky-600 dark:text-sky-400" />
            </div>
            <div>
              <p className="stat-label">Waiting</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{waitingCustomers.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-lg flex items-center justify-center">
              <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
            </div>
            <div>
              <p className="stat-label">Serving</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{servingCustomers.length}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <p className="stat-label">Completed Today</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{completedToday}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="p-5 border-b border-slate-200 dark:border-slate-700">
            <h2 className="section-title">Waiting Queue</h2>
          </div>
          <div className="p-5">
            {waitingCustomers.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <Users className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-500 dark:text-slate-400">No customers waiting</p>
              </div>
            ) : (
              <div className="space-y-3">
                {waitingCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-10 h-10 bg-slate-900 dark:bg-white rounded-full flex items-center justify-center flex-shrink-0">
                          <span className="text-sm font-bold text-white dark:text-slate-900">{customer.position}</span>
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-semibold text-slate-900 dark:text-white truncate">{customer.name}</h3>
                          <div className="flex items-center gap-3 text-sm text-slate-500 dark:text-slate-400">
                            {customer.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {customer.phone}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <span className={`badge ${getPriorityBadge(customer.priority)} flex-shrink-0`}>
                        {customer.priority}
                      </span>
                    </div>
                    {customer.notes && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3 pl-[52px]">{customer.notes}</p>
                    )}
                    <div className="flex gap-2 pl-[52px]">
                      <button
                        onClick={() => updateCustomerStatus(customer.id, 'serving', customer)}
                        className="flex-1 btn-primary h-9 text-sm"
                      >
                        {settings?.whatsapp_enabled && customer.phone && (
                          <MessageCircle className="w-3.5 h-3.5" />
                        )}
                        Start Serving
                      </button>
                      <button
                        onClick={() => updateCustomerStatus(customer.id, 'cancelled')}
                        className="btn-ghost h-9 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="card">
          <div className="p-5 border-b border-slate-200 dark:border-slate-700">
            <h2 className="section-title">Currently Serving</h2>
          </div>
          <div className="p-5">
            {servingCustomers.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-12 h-12 bg-slate-100 dark:bg-slate-800 rounded-xl flex items-center justify-center mx-auto mb-3">
                  <AlertCircle className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-slate-500 dark:text-slate-400">No customers being served</p>
              </div>
            ) : (
              <div className="space-y-3">
                {servingCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg"
                  >
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="min-w-0">
                        <h3 className="font-semibold text-slate-900 dark:text-white truncate">{customer.name}</h3>
                        <div className="flex items-center gap-3 text-sm text-slate-600 dark:text-slate-400">
                          {customer.phone && (
                            <span className="flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {customer.phone}
                            </span>
                          )}
                          {customer.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="w-3 h-3" />
                              {customer.email}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className="badge badge-warning flex-shrink-0">Serving</span>
                    </div>
                    {customer.notes && (
                      <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{customer.notes}</p>
                    )}
                    <button
                      onClick={() => updateCustomerStatus(customer.id, 'completed')}
                      className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                    >
                      <CheckCircle className="w-4 h-4" />
                      Mark Complete
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <AddCustomerModal
          queueId={queueId}
          nextPosition={waitingCustomers.length + 1}
          onClose={() => setShowAddModal(false)}
        />
      )}

      {showQRModal && settings?.public_url_slug && (
        <QRCodeModal
          queueName={queue.name}
          publicUrl={settings.public_url_slug}
          onClose={() => setShowQRModal(false)}
        />
      )}
    </div>
  );
}

interface AddCustomerModalProps {
  queueId: string;
  nextPosition: number;
  onClose: () => void;
}

function AddCustomerModal({ queueId, nextPosition, onClose }: AddCustomerModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [priority, setPriority] = useState<'normal' | 'high' | 'urgent'>('normal');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await supabase.from('queue_customers').insert({
        queue_id: queueId,
        name,
        email: email || null,
        phone: phone || null,
        position: nextPosition,
        status: 'waiting',
        priority,
        notes,
        joined_at: new Date().toISOString(),
      });

      onClose();
    } catch (error) {
      console.error('Error adding customer:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="card max-w-md w-full slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="p-5 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Add Customer</h2>
          <button
            onClick={onClose}
            className="btn-ghost p-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label className="input-label">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input"
              placeholder="Customer name"
            />
          </div>

          <div>
            <label className="input-label">Phone (WhatsApp)</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="input"
              placeholder="+1 (555) 000-0000"
            />
          </div>

          <div>
            <label className="input-label">Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input"
              placeholder="customer@example.com"
            />
          </div>

          <div>
            <label className="input-label">Priority</label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as any)}
              className="input"
            >
              <option value="normal">Normal</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>

          <div>
            <label className="input-label">Notes</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="Special requests or notes..."
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary flex-1"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="btn-primary flex-1 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Adding...
                </>
              ) : (
                'Add Customer'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
