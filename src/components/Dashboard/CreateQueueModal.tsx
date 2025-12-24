import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface CreateQueueModalProps {
  businessId: string;
  onClose: () => void;
  onCreated: () => void;
}

const colorOptions = [
  { name: 'Slate', value: '#475569' },
  { name: 'Sky', value: '#0ea5e9' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Teal', value: '#14b8a6' },
];

export default function CreateQueueModal({ businessId, onClose, onCreated }: CreateQueueModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [maxCapacity, setMaxCapacity] = useState(100);
  const [estimatedWaitTime, setEstimatedWaitTime] = useState(15);
  const [color, setColor] = useState(colorOptions[0].value);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { error: insertError } = await supabase.from('queues').insert({
        business_id: businessId,
        name,
        description,
        max_capacity: maxCapacity,
        estimated_wait_time: estimatedWaitTime,
        color,
        is_active: true,
      });

      if (insertError) throw insertError;

      onCreated();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create queue');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={onClose}>
      <div className="card max-w-xl w-full max-h-[90vh] overflow-y-auto slide-up" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-700 p-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-slate-900 dark:text-white">Create New Queue</h2>
          <button onClick={onClose} className="btn-ghost p-2">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-5">
          {error && (
            <div className="bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="name" className="input-label">Queue Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="input"
              placeholder="e.g., Customer Service, Returns, VIP"
            />
          </div>

          <div>
            <label htmlFor="description" className="input-label">Description</label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="input resize-none"
              placeholder="Brief description of this queue..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="maxCapacity" className="input-label">Max Capacity</label>
              <input
                id="maxCapacity"
                type="number"
                value={maxCapacity}
                onChange={(e) => setMaxCapacity(parseInt(e.target.value))}
                required
                min={1}
                className="input"
              />
            </div>

            <div>
              <label htmlFor="estimatedWaitTime" className="input-label">Est. Wait (minutes)</label>
              <input
                id="estimatedWaitTime"
                type="number"
                value={estimatedWaitTime}
                onChange={(e) => setEstimatedWaitTime(parseInt(e.target.value))}
                required
                min={1}
                className="input"
              />
            </div>
          </div>

          <div>
            <label className="input-label">Queue Color</label>
            <div className="grid grid-cols-6 gap-2">
              {colorOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setColor(option.value)}
                  className={`aspect-square rounded-lg border-2 transition-all duration-200 ${
                    color === option.value
                      ? 'border-slate-900 dark:border-white scale-105'
                      : 'border-transparent hover:scale-105'
                  }`}
                  style={{ backgroundColor: option.value }}
                  title={option.name}
                />
              ))}
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">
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
                  Creating...
                </>
              ) : (
                'Create Queue'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
