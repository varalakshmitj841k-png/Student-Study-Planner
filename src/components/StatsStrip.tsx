interface StatsStripProps {
  totalCount: number;
  pendingCount: number;
  completedCount: number;
}

export function StatsStrip({ totalCount, pendingCount, completedCount }: StatsStripProps) {
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section
      aria-label="Study task summary"
      className="bg-white border border-slate-200 rounded-xl overflow-hidden"
    >
      <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200">
        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Total Tasks</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {totalCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {totalCount === 1 ? '1 study item saved' : `${totalCount} study items saved`}
          </p>
        </div>

        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <p className="text-xs font-medium text-slate-500">Pending Tasks</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-blue-700 tabular-nums">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {pendingCount === 0 ? 'All caught up' : 'Remaining to finish'}
          </p>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-medium text-slate-500">Completed Tasks</p>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-emerald-700 tabular-nums">
            {completedCount}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {completedCount === 0 ? 'None finished yet' : 'Marked as done'}
          </p>
        </div>

        <div className="p-5 sm:p-6 border-l border-slate-200 lg:border-l-0">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-xs font-medium text-slate-500">Completion Progress</p>
            <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
              {completionRate}%
            </span>
          </div>
          <p className="mt-2 font-display text-2xl sm:text-3xl font-bold text-slate-900 tabular-nums">
            {completedCount}
            <span className="text-lg font-medium text-slate-400">/{totalCount}</span>
          </p>
          <div
            className="mt-2.5 w-full h-1.5 bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={completionRate}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Study task completion progress"
          >
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
