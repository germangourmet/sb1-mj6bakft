import { useEffect, useState } from 'react';
import { Plus, Trash2, Users, ToggleLeft, ToggleRight, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import CreateQueueModal from './CreateQueueModal';

interface Queue {
  id: string;
  name: string;
  description: string;
  color: string;
  max_capacity: number;
  estimated_wait_time: number;
  is_active: boolean;
  active_count: number;
}

interface QueueManagementProps {
  onSelectQueue: (queueId: string) => void;
}

export default function QueueManagement({ onSelectQueue }: QueueManagementProps) {
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);

  useEffect(() => {
    loadQueues();
  }, []);

  const loadQueues = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: business } = await supabase
        .from('businesses')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!business) return;

      setBusinessId(business.id);

      const { data: queuesData } = await supabase
        .from('queues')
        .select('*')
        .eq('business_id', business.id)
        .order('created_at', { ascending: false });

      if (queuesData) {
        const queuesWithCounts = await Promise.all(
          queuesData.map(async (queue) => {
            const { count } = await supabase
              .from('queue_customers')
              .select('*', { count: 'exact', head: true })
              .eq('queue_id', queue.id)
              .eq('status', 'waiting');

            return {
              ...queue,
              active_count: count || 0,
            };
          })
        );

        setQueues(queuesWithCounts);
      }
    } catch (error) {
      console.error('Error loading queues:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleQueueStatus = async (queueId: string, currentStatus: boolean) => {
    try {
      await supabase
        .from('queues')
        .update({ is_active: !currentStatus })
        .eq('id', queueId);

      setQueues(queues.map(q =>
        q.id === queueId ? { ...q, is_active: !currentStatus } : q
      ));
    } catch (error) {
      console.error('Error toggling queue status:', error);
    }
  };

  const deleteQueue = async (queueId: string) => {
    if (!confirm('Are you sure you want to delete this queue? This will remove all associated customers.')) {
      return;
    }

    try {
      await supabase.from('queues').delete().eq('id', queueId);
      setQueues(queues.filter(q => q.id !== queueId));
    } catch (error) {
      console.error('Error deleting queue:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-slate-900 dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Queues</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Create and manage your service queues</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary"
        >
          <Plus className="w-4 h-4" />
          Create Queue
        </button>
      </div>

      {queues.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">No queues yet</h3>
          <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">Create your first queue to start managing customers</p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary"
          >
            <Plus className="w-4 h-4" />
            Create Your First Queue
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {queues.map((queue) => (
            <div key={queue.id} className="card p-5 hover:shadow-md transition-all duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${queue.color}15` }}
                  >
                    <Users className="w-5 h-5" style={{ color: queue.color }} />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-900 dark:text-white truncate">{queue.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400 truncate">{queue.description}</p>
                  </div>
                </div>
                <span className={`badge flex-shrink-0 ${queue.is_active ? 'badge-success' : 'badge-neutral'}`}>
                  {queue.is_active ? 'Active' : 'Paused'}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-4 py-4 border-y border-slate-100 dark:border-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Waiting</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.active_count}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Capacity</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.max_capacity}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Est. Wait</p>
                  <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.estimated_wait_time}m</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSelectQueue(queue.id)}
                  className="flex-1 btn-primary h-10"
                >
                  Manage
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  onClick={() => toggleQueueStatus(queue.id, queue.is_active)}
                  className="btn-ghost p-2.5"
                  title={queue.is_active ? 'Pause queue' : 'Activate queue'}
                >
                  {queue.is_active ? (
                    <ToggleRight className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <ToggleLeft className="w-5 h-5" />
                  )}
                </button>
                <button
                  onClick={() => deleteQueue(queue.id)}
                  className="btn-ghost p-2.5 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                  title="Delete queue"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal && businessId && (
        <CreateQueueModal
          businessId={businessId}
          onClose={() => setShowCreateModal(false)}
          onCreated={loadQueues}
        />
      )}
    </div>
  );
}
