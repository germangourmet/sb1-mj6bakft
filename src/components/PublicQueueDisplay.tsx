import { useEffect, useState } from 'react';
import { Users, Clock, Phone, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { sendWhatsAppNotification, generateWhatsAppJoinMessage } from '../utils/notifications';

interface Queue {
  id: string;
  name: string;
  description: string;
  estimatedWaitTime: number;
  color: string;
}

interface Customer {
  id: string;
  name: string;
  position: number;
  status: string;
  joinedAt: string;
}

interface QueueSettings {
  allowSelfCheckin: boolean;
  whatsappEnabled: boolean;
}

export default function PublicQueueDisplay({ slug }: { slug: string }) {
  const [queue, setQueue] = useState<Queue | null>(null);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [settings, setSettings] = useState<QueueSettings | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCheckin, setShowCheckin] = useState(false);
  const [checkinForm, setCheckinForm] = useState({
    name: '',
    phone: '',
    email: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [joinedPosition, setJoinedPosition] = useState<number | null>(null);

  useEffect(() => {
    loadQueueData();

    const channel = supabase
      .channel(`public-queue-${slug}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'queue_customers',
        },
        () => {
          loadQueueData();
        }
      )
      .subscribe();

    const interval = setInterval(loadQueueData, 10000);

    return () => {
      channel.unsubscribe();
      clearInterval(interval);
    };
  }, [slug]);

  const loadQueueData = async () => {
    try {
      const { data: settingsData, error: settingsError } = await supabase
        .from('queue_settings')
        .select('*, queues!inner(*)')
        .eq('public_url_slug', slug)
        .eq('public_display_enabled', true)
        .maybeSingle();

      if (settingsError) throw settingsError;
      if (!settingsData) {
        setLoading(false);
        return;
      }

      const queueData = (settingsData as any).queues;
      setQueue({
        id: queueData.id,
        name: queueData.name,
        description: queueData.description,
        estimatedWaitTime: queueData.estimated_wait_time,
        color: queueData.color,
      });

      setSettings({
        allowSelfCheckin: settingsData.allow_self_checkin,
        whatsappEnabled: settingsData.whatsapp_enabled,
      });

      const { data: customersData, error: customersError } = await supabase
        .from('queue_customers')
        .select('*')
        .eq('queue_id', queueData.id)
        .eq('status', 'waiting')
        .order('position', { ascending: true });

      if (customersError) throw customersError;

      setCustomers(
        customersData.map(c => ({
          id: c.id,
          name: c.name,
          position: c.position,
          status: c.status,
          joinedAt: c.joined_at,
        }))
      );

      setLoading(false);
    } catch (error) {
      console.error('Error loading queue data:', error);
      setLoading(false);
    }
  };

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queue || !checkinForm.name || !checkinForm.phone) return;

    setSubmitting(true);

    try {
      const nextPosition = customers.length > 0
        ? Math.max(...customers.map(c => c.position)) + 1
        : 1;

      const { data, error } = await supabase
        .from('queue_customers')
        .insert({
          queue_id: queue.id,
          name: checkinForm.name,
          phone: checkinForm.phone,
          email: checkinForm.email || null,
          position: nextPosition,
          status: 'waiting',
          whatsapp_opt_in: true,
          checkin_method: 'self_service',
        })
        .select()
        .single();

      if (error) throw error;

      if (settings?.whatsappEnabled && checkinForm.phone) {
        const message = generateWhatsAppJoinMessage(
          checkinForm.name,
          queue.name,
          nextPosition,
          queue.estimatedWaitTime * nextPosition
        );
        await sendWhatsAppNotification(checkinForm.phone, message, data.id);
      }

      setJoinedPosition(nextPosition);
      setCheckinForm({ name: '', phone: '', email: '' });
      setShowCheckin(false);
      loadQueueData();
    } catch (error) {
      console.error('Error checking in:', error);
      alert('Failed to check in. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-slate-900 dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!queue) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h1 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">Queue Not Found</h1>
          <p className="text-slate-500 dark:text-slate-400">This queue is not available.</p>
        </div>
      </div>
    );
  }

  const estimatedWait = joinedPosition
    ? joinedPosition * queue.estimatedWaitTime
    : customers.length * queue.estimatedWaitTime;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <div className="max-w-lg mx-auto p-4 py-8">
        <div className="card overflow-hidden">
          <div className="p-6 bg-slate-900 dark:bg-slate-800 text-white">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
                <span className="text-lg font-bold">Q</span>
              </div>
              <div>
                <h1 className="text-xl font-semibold">{queue.name}</h1>
                {queue.description && (
                  <p className="text-sm text-slate-300">{queue.description}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center gap-2 text-slate-300 text-sm mb-1">
                  <Users className="w-4 h-4" />
                  <span>In Queue</span>
                </div>
                <p className="text-2xl font-bold">{customers.length}</p>
              </div>
              <div className="bg-white/10 rounded-lg p-4">
                <div className="flex items-center gap-2 text-slate-300 text-sm mb-1">
                  <Clock className="w-4 h-4" />
                  <span>Est. Wait</span>
                </div>
                <p className="text-2xl font-bold">{estimatedWait}m</p>
              </div>
            </div>
          </div>

          <div className="p-6">
            {joinedPosition && (
              <div className="mb-6 p-4 bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800 rounded-xl">
                <p className="text-sm text-emerald-700 dark:text-emerald-400 mb-1">You're in the queue!</p>
                <p className="text-2xl font-bold text-emerald-900 dark:text-emerald-100">
                  Position #{joinedPosition}
                </p>
                <p className="text-sm text-emerald-600 dark:text-emerald-500 mt-1">
                  We'll notify you via WhatsApp when it's your turn.
                </p>
              </div>
            )}

            {settings?.allowSelfCheckin && !joinedPosition && (
              <div className="mb-6">
                {!showCheckin ? (
                  <button
                    onClick={() => setShowCheckin(true)}
                    className="btn-primary w-full h-12 text-base"
                  >
                    Join Queue
                  </button>
                ) : (
                  <form onSubmit={handleCheckin} className="space-y-4">
                    <h3 className="font-semibold text-slate-900 dark:text-white">Join the queue</h3>

                    <div>
                      <label className="input-label">Name</label>
                      <input
                        type="text"
                        required
                        value={checkinForm.name}
                        onChange={(e) => setCheckinForm({ ...checkinForm, name: e.target.value })}
                        className="input"
                        placeholder="Your name"
                      />
                    </div>

                    <div>
                      <label className="input-label">
                        <Phone className="w-3.5 h-3.5 inline mr-1.5" />
                        WhatsApp Number
                      </label>
                      <input
                        type="tel"
                        required
                        value={checkinForm.phone}
                        onChange={(e) => setCheckinForm({ ...checkinForm, phone: e.target.value })}
                        className="input"
                        placeholder="+1 (555) 000-0000"
                      />
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                        We'll send you updates about your position
                      </p>
                    </div>

                    <div>
                      <label className="input-label">Email (optional)</label>
                      <input
                        type="email"
                        value={checkinForm.email}
                        onChange={(e) => setCheckinForm({ ...checkinForm, email: e.target.value })}
                        className="input"
                        placeholder="your@email.com"
                      />
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        disabled={submitting}
                        className="btn-primary flex-1 h-11 disabled:opacity-50"
                      >
                        {submitting ? (
                          <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Joining...
                          </>
                        ) : (
                          'Join Queue'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCheckin(false)}
                        className="btn-secondary px-4"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </div>
            )}

            <div>
              <h2 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-3">
                Current Queue
              </h2>

              {customers.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 dark:text-slate-400">No one in queue</p>
                  {settings?.allowSelfCheckin && (
                    <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">Be the first to join!</p>
                  )}
                </div>
              ) : (
                <div className="space-y-2">
                  {customers.slice(0, 8).map((customer, index) => (
                    <div
                      key={customer.id}
                      className={`flex items-center gap-4 p-3 rounded-lg transition-all ${
                        index === 0
                          ? 'bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800'
                          : 'bg-slate-50 dark:bg-slate-800/50'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm ${
                          index === 0
                            ? 'bg-emerald-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {customer.position}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-slate-900 dark:text-white truncate">
                          {customer.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {index === 0 ? 'Now serving' : `Joined ${new Date(customer.joinedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
                        </p>
                      </div>
                      {index === 0 && (
                        <span className="badge badge-success">Now</span>
                      )}
                    </div>
                  ))}
                  {customers.length > 8 && (
                    <p className="text-center text-sm text-slate-500 dark:text-slate-400 py-2">
                      +{customers.length - 8} more in queue
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-xs text-slate-400 dark:text-slate-500 mt-6">
          This page updates automatically
        </p>
      </div>
    </div>
  );
}
