import { useEffect, useState } from 'react';
import { Search, Clock, TrendingUp, Phone, Mail } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface CustomerRecord {
  id: string;
  phone: string;
  email: string | null;
  name: string;
  totalVisits: number;
  lastVisit: string;
  avgWaitTime: number;
  notes: string;
}

export default function CustomerHistory({ businessId }: { businessId: string }) {
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [filteredCustomers, setFilteredCustomers] = useState<CustomerRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadCustomerHistory();
  }, [businessId]);

  useEffect(() => {
    if (searchTerm) {
      const filtered = customers.filter(
        (c) =>
          c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          c.phone.includes(searchTerm) ||
          (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredCustomers(filtered);
    } else {
      setFilteredCustomers(customers);
    }
  }, [searchTerm, customers]);

  const loadCustomerHistory = async () => {
    try {
      const { data, error } = await supabase
        .from('customer_history')
        .select('*')
        .eq('business_id', businessId)
        .order('last_visit', { ascending: false });

      if (error) throw error;

      setCustomers(
        data.map((c) => ({
          id: c.id,
          phone: c.phone,
          email: c.email,
          name: c.name,
          totalVisits: c.total_visits,
          lastVisit: c.last_visit,
          avgWaitTime: c.avg_wait_time,
          notes: c.notes,
        }))
      );

      setLoading(false);
    } catch (error) {
      console.error('Error loading customer history:', error);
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

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="page-title">Customers</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">{customers.length} total customers</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400 w-5 h-5" />
        <input
          type="text"
          placeholder="Search by name, phone, or email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="input pl-12"
        />
      </div>

      {filteredCustomers.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-8 h-8 text-slate-400" />
          </div>
          <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">
            {searchTerm ? 'No customers found' : 'No customer history yet'}
          </h3>
          <p className="text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
            {searchTerm
              ? 'Try adjusting your search terms'
              : 'Customer history is automatically tracked when customers complete their queue visits.'}
          </p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-700">
                  <th className="table-header">Customer</th>
                  <th className="table-header">Contact</th>
                  <th className="table-header">Visits</th>
                  <th className="table-header">Avg Wait</th>
                  <th className="table-header">Last Visit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filteredCustomers.map((customer) => (
                  <tr key={customer.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                    <td className="table-cell">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-slate-600 dark:text-slate-400">
                            {customer.name.charAt(0).toUpperCase()}
                          </span>
                        </div>
                        <p className="font-medium text-slate-900 dark:text-white">{customer.name}</p>
                      </div>
                    </td>
                    <td className="table-cell">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                          <Phone className="w-3.5 h-3.5" />
                          {customer.phone}
                        </div>
                        {customer.email && (
                          <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-500">
                            <Mail className="w-3.5 h-3.5" />
                            {customer.email}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="table-cell">
                      <span className="badge badge-success">
                        {customer.totalVisits} {customer.totalVisits === 1 ? 'visit' : 'visits'}
                      </span>
                    </td>
                    <td className="table-cell">
                      <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                        <Clock className="w-4 h-4" />
                        {Math.round(customer.avgWaitTime)} min
                      </div>
                    </td>
                    <td className="table-cell text-slate-500 dark:text-slate-400">
                      {new Date(customer.lastVisit).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
