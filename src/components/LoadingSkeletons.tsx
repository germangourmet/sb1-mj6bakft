export function CardSkeleton() {
  return (
    <div className="card p-6 animate-pulse">
      <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
      <div className="h-8 bg-slate-200 dark:bg-slate-700 rounded w-1/2 mb-2"></div>
      <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-3/4"></div>
    </div>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="card overflow-hidden">
      <div className="p-5 border-b border-slate-200 dark:border-slate-700">
        <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4 animate-pulse"></div>
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="p-5 flex items-center gap-4 animate-pulse">
            <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4"></div>
              <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
            </div>
            <div className="h-8 w-20 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartSkeleton() {
  return (
    <div className="card p-6">
      <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-6 animate-pulse"></div>
      <div className="space-y-4">
        {[60, 80, 45, 90, 70].map((height, i) => (
          <div key={i} className="flex items-end gap-2">
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-16 animate-pulse"></div>
            <div
              className="bg-slate-200 dark:bg-slate-700 rounded animate-pulse"
              style={{ height: `${height}px`, flex: 1 }}
            ></div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function QueueCardSkeleton() {
  return (
    <div className="card p-5 animate-pulse">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
          <div className="space-y-2">
            <div className="h-5 bg-slate-200 dark:bg-slate-700 rounded w-32"></div>
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-24"></div>
          </div>
        </div>
        <div className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded-full"></div>
      </div>
      <div className="grid grid-cols-3 gap-4 py-4 border-y border-slate-100 dark:border-slate-800 mb-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="space-y-2">
            <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-12"></div>
            <div className="h-6 bg-slate-200 dark:bg-slate-700 rounded w-8"></div>
          </div>
        ))}
      </div>
      <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
    </div>
  );
}
