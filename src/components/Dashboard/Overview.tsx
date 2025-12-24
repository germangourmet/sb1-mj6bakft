import { useEffect, useState } from 'react';
import { Users, Clock, TrendingUp, Activity, Plus, ArrowUpRight, ArrowRight } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface OverviewStats {
  totalQueues: number;
  activeCustomers: number;
  avgWaitTime: number;
  todayServed: number;
}

interface Queue {
  id: string;
  name: string;
  color: string;
  is_active: boolean;
  active_count: number;
}

interface OverviewProps {
  onCreateQueue: () => void;
  onSelectQueue: (queueId: string) => void;
  onBusinessIdLoad?: (id: string) => void;
}

export default function Overview({ onCreateQueue, onSelectQueue, onBusinessIdLoad }: OverviewProps) {
  const [stats, setStats] = useState<OverviewStats>({
    totalQueues: 0,
    activeCustomers: 0,
    avgWaitTime: 0,
    todayServed: 0,
  });
  const [queues, setQueues] = useState<Queue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: business } = await supabase
        .from('businesses')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!business) return;

      if (onBusinessIdLoad) {
        onBusinessIdLoad(business.id);
      }

      const { data: queuesData } = await supabase
        .from('queues')
        .select('*')
        .eq('business_id', business.id);

      if (queuesData) {
        const queuesWithCounts = await Promise.all(
          queuesData.map(async (queue) => {
            const { count } = await supabase
              .from('queue_customers')
              .select('*', { count: 'exact', head: true })
              .eq('queue_id', queue.id)
              .eq('status', 'waiting');

            return {
              id: queue.id,
              name: queue.name,
              color: queue.color,
              is_active: queue.is_active,
              active_count: count || 0,
            };
          })
        );

        setQueues(queuesWithCounts);

        const totalActive = queuesWithCounts.reduce((sum, q) => sum + q.active_count, 0);

        const today = new Date().toISOString().split('T')[0];
        const { data: analyticsData } = await supabase
          .from('queue_analytics')
          .select('*')
          .in('queue_id', queuesData.map(q => q.id))
          .eq('date', today);

        const todayServed = analyticsData?.reduce((sum, a) => sum + a.total_customers, 0) || 0;
        const avgWait = analyticsData?.length
          ? analyticsData.reduce((sum, a) => sum + a.avg_wait_time, 0) / analyticsData.length
          : 0;

        setStats({
          totalQueues: queuesData.length,
          activeCustomers: totalActive,
          avgWaitTime: Math.round(avgWait),
          todayServed,
        });
      }
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-slate-900 dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Queues',
      value: stats.totalQueues,
      icon: Activity,
      change: '+2 this week',
      positive: true,
    },
    {
      label: 'Active Customers',
      value: stats.activeCustomers,
      icon: Users,
      change: 'Currently waiting',
      positive: true,
    },
    {
      label: 'Avg Wait Time',
      value: `${stats.avgWaitTime}m`,
      icon: Clock,
      change: '-12% vs last week',
      positive: true,
    },
    {
      label: 'Served Today',
      value: stats.todayServed,
      icon: TrendingUp,
      change: '+18% vs yesterday',
      positive: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Overview</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Monitor your queue performance in real-time
          </p>
        </div>
        <button onClick={onCreateQueue} className="btn-primary">
          <Plus className="w-4 h-4" />
          Create Queue
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
                  <Icon className="w-5 h-5 text-slate-600 dark:text-slate-400" />
                </div>
                {stat.positive && (
                  <ArrowUpRight className="w-4 h-4 text-emerald-500" />
                )}
              </div>
              <p className="stat-label">{stat.label}</p>
              <p className="stat-value">{stat.value}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{stat.change}</p>
            </div>
          );
        })}
      </div>

      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="section-title">Active Queues</h2>
          {queues.length > 0 && (
            <button className="btn-ghost text-sm">
              View all
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>

        {queues.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <Activity className="w-8 h-8 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
              No queues yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-6 max-w-sm mx-auto">
              Create your first queue to start managing customers and reducing wait times.
            </p>
            <button onClick={onCreateQueue} className="btn-primary">
              <Plus className="w-4 h-4" />
              Create Your First Queue
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {queues.map((queue) => (
              <button
                key={queue.id}
                onClick={() => onSelectQueue(queue.id)}
                className="card p-5 text-left hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md transition-all duration-200 group"
              >
                <div className="flex items-start justify-between mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${queue.color}15` }}
                  >
                    <Activity className="w-5 h-5" style={{ color: queue.color }} />
                  </div>
                  <span className={`badge ${queue.is_active ? 'badge-success' : 'badge-neutral'}`}>
                    {queue.is_active ? 'Active' : 'Paused'}
                  </span>
                </div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1 group-hover:text-slate-700 dark:group-hover:text-slate-200 transition-colors">
                  {queue.name}
                </h3>
                <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                  <Users className="w-4 h-4" />
                  <span className="text-sm">{queue.active_count} in queue</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
