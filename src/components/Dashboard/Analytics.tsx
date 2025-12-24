import { useEffect, useState } from 'react';
import { Users, Clock, Star, BarChart3, Lightbulb, TrendingUp, TrendingDown } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface QueueAnalytics {
  queue_name: string;
  queue_color: string;
  total_customers: number;
  avg_wait_time: number;
  avg_service_time: number;
  peak_hour: number;
  customer_satisfaction: number;
}

interface AIInsight {
  type: 'success' | 'warning' | 'info';
  title: string;
  description: string;
}

export default function Analytics() {
  const [analytics, setAnalytics] = useState<QueueAnalytics[]>([]);
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'today' | 'week' | 'month'>('today');

  useEffect(() => {
    loadAnalytics();
  }, [timeRange]);

  const loadAnalytics = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data: business } = await supabase
        .from('businesses')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!business) return;

      const { data: queues } = await supabase
        .from('queues')
        .select('id, name, color')
        .eq('business_id', business.id);

      if (!queues) return;

      const today = new Date();
      let startDate = new Date();

      if (timeRange === 'week') {
        startDate.setDate(today.getDate() - 7);
      } else if (timeRange === 'month') {
        startDate.setDate(today.getDate() - 30);
      }

      const analyticsData: QueueAnalytics[] = await Promise.all(
        queues.map(async (queue) => {
          const { data: customers } = await supabase
            .from('queue_customers')
            .select('*')
            .eq('queue_id', queue.id)
            .gte('joined_at', startDate.toISOString());

          const totalCustomers = customers?.length || 0;
          const completedCustomers = customers?.filter(c => c.completed_at) || [];

          const avgWaitTime = completedCustomers.length
            ? Math.round(
                completedCustomers.reduce((sum, c) => {
                  const wait = new Date(c.served_at || c.completed_at).getTime() - new Date(c.joined_at).getTime();
                  return sum + wait / 60000;
                }, 0) / completedCustomers.length
              )
            : 0;

          const avgServiceTime = completedCustomers.filter(c => c.served_at).length
            ? Math.round(
                completedCustomers
                  .filter(c => c.served_at)
                  .reduce((sum, c) => {
                    const service = new Date(c.completed_at!).getTime() - new Date(c.served_at!).getTime();
                    return sum + service / 60000;
                  }, 0) / completedCustomers.filter(c => c.served_at).length
              )
            : 0;

          const hourCounts = new Array(24).fill(0);
          customers?.forEach(c => {
            const hour = new Date(c.joined_at).getHours();
            hourCounts[hour]++;
          });
          const peakHour = hourCounts.indexOf(Math.max(...hourCounts));

          const satisfaction = avgWaitTime > 0
            ? Math.max(2, 5 - (avgWaitTime / 10))
            : 4.5;

          return {
            queue_name: queue.name,
            queue_color: queue.color,
            total_customers: totalCustomers,
            avg_wait_time: avgWaitTime,
            avg_service_time: avgServiceTime,
            peak_hour: peakHour,
            customer_satisfaction: Number(satisfaction.toFixed(1)),
          };
        })
      );

      setAnalytics(analyticsData);
      generateAIInsights(analyticsData);
    } catch (error) {
      console.error('Error loading analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAIInsights = (data: QueueAnalytics[]) => {
    const newInsights: AIInsight[] = [];

    const avgWaitTime = data.length
      ? data.reduce((sum, q) => sum + q.avg_wait_time, 0) / data.length
      : 0;
    const avgSatisfaction = data.length
      ? data.reduce((sum, q) => sum + q.customer_satisfaction, 0) / data.length
      : 0;

    if (avgWaitTime < 10 && avgWaitTime > 0) {
      newInsights.push({
        type: 'success',
        title: 'Excellent Wait Times',
        description: `Average wait time of ${Math.round(avgWaitTime)} minutes is excellent. Customers are being served efficiently.`,
      });
    } else if (avgWaitTime > 20) {
      newInsights.push({
        type: 'warning',
        title: 'High Wait Times Detected',
        description: `Average wait time of ${Math.round(avgWaitTime)} minutes is above optimal. Consider adding more staff during peak hours.`,
      });
    }

    if (avgSatisfaction >= 4.5) {
      newInsights.push({
        type: 'success',
        title: 'High Customer Satisfaction',
        description: `Predicted satisfaction score of ${avgSatisfaction.toFixed(1)}/5.0 indicates very happy customers.`,
      });
    }

    const busyQueues = data.filter(q => q.total_customers > 20);
    if (busyQueues.length > 0) {
      newInsights.push({
        type: 'info',
        title: 'Peak Performance Analysis',
        description: `${busyQueues.map(q => q.queue_name).join(', ')} ${busyQueues.length === 1 ? 'is' : 'are'} experiencing high traffic. Peak hours are typically around ${busyQueues[0].peak_hour}:00.`,
      });
    }

    if (data.length > 0 && data.some(q => q.total_customers > 0)) {
      newInsights.push({
        type: 'info',
        title: 'Staffing Recommendation',
        description: `Based on current patterns, consider additional staffing between ${Math.min(...data.map(q => q.peak_hour))}:00 - ${Math.min(...data.map(q => q.peak_hour)) + 2}:00 for optimal efficiency.`,
      });
    }

    setInsights(newInsights);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-slate-200 dark:border-slate-700 border-t-slate-900 dark:border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  const totalCustomers = analytics.reduce((sum, q) => sum + q.total_customers, 0);
  const avgWaitTime = analytics.length
    ? Math.round(analytics.reduce((sum, q) => sum + q.avg_wait_time, 0) / analytics.length)
    : 0;
  const avgSatisfaction = analytics.length
    ? (analytics.reduce((sum, q) => sum + q.customer_satisfaction, 0) / analytics.length).toFixed(1)
    : '0.0';

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Analytics</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Performance insights and recommendations</p>
        </div>
        <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-lg">
          {(['today', 'week', 'month'] as const).map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                timeRange === range
                  ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
              <Users className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="stat-label">Total Customers</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{totalCustomers}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
              <Clock className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="stat-label">Avg Wait Time</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{avgWaitTime}m</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
              <Star className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="stat-label">Satisfaction</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{avgSatisfaction}</p>
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-lg flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-slate-600 dark:text-slate-400" />
            </div>
            <div>
              <p className="stat-label">Active Queues</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white">{analytics.length}</p>
            </div>
          </div>
        </div>
      </div>

      {insights.length > 0 && (
        <div className="card p-6 bg-slate-900 dark:bg-slate-800 border-0">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-white/10 rounded-lg flex items-center justify-center">
              <Lightbulb className="w-5 h-5 text-white" />
            </div>
            <h2 className="text-lg font-semibold text-white">Insights</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {insights.map((insight, index) => (
              <div
                key={index}
                className="p-4 bg-white/5 rounded-lg border border-white/10"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-2 h-2 rounded-full mt-2 flex-shrink-0 ${
                    insight.type === 'success' ? 'bg-emerald-400' :
                    insight.type === 'warning' ? 'bg-amber-400' : 'bg-sky-400'
                  }`} />
                  <div>
                    <h3 className="font-medium text-white mb-1">{insight.title}</h3>
                    <p className="text-sm text-slate-300">{insight.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div>
        <h2 className="section-title mb-4">Queue Performance</h2>
        {analytics.length === 0 ? (
          <div className="card p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <BarChart3 className="w-8 h-8 text-slate-400" />
            </div>
            <p className="text-slate-500 dark:text-slate-400">No analytics data available yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {analytics.map((queue) => (
              <div key={queue.queue_name} className="card p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center"
                    style={{ backgroundColor: `${queue.queue_color}15` }}
                  >
                    <BarChart3 className="w-5 h-5" style={{ color: queue.queue_color }} />
                  </div>
                  <h3 className="font-semibold text-slate-900 dark:text-white">{queue.queue_name}</h3>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Customers Served</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.total_customers}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Avg Wait Time</p>
                    <div className="flex items-center gap-2">
                      <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.avg_wait_time}m</p>
                      {queue.avg_wait_time < 10 ? (
                        <TrendingDown className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <TrendingUp className="w-4 h-4 text-amber-500" />
                      )}
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Avg Service Time</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.avg_service_time}m</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">Peak Hour</p>
                    <p className="text-xl font-bold text-slate-900 dark:text-white">{queue.peak_hour}:00</p>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-slate-600 dark:text-slate-400">Satisfaction Score</span>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
                      <span className="font-semibold text-slate-900 dark:text-white">{queue.customer_satisfaction}</span>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-2">
                    <div
                      className="bg-amber-500 h-2 rounded-full transition-all"
                      style={{ width: `${(queue.customer_satisfaction / 5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
