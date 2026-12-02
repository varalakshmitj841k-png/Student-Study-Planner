import { Search, X } from 'lucide-react';
import { TaskFilter, TaskSort } from '../types/study';

interface TaskFiltersProps {
  activeFilter: TaskFilter;
  onFilterChange: (filter: TaskFilter) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  subjectFilter: string;
  onSubjectFilterChange: (subject: string) => void;
  availableSubjects: string[];
  sortBy: TaskSort;
  onSortChange: (sort: TaskSort) => void;
  counts: {
    all: number;
    pending: number;
    completed: number;
  };
}

export function TaskFilters({
  activeFilter,
  onFilterChange,
  searchQuery,
  onSearchChange,
  subjectFilter,
  onSubjectFilterChange,
  availableSubjects,
  sortBy,
  onSortChange,
  counts,
}: TaskFiltersProps) {
  const filterTabs: { id: TaskFilter; label: string; count: number }[] = [
    { id: 'all', label: 'All Tasks', count: counts.all },
    { id: 'pending', label: 'Pending', count: counts.pending },
    { id: 'completed', label: 'Completed', count: counts.completed },
  ];

  return (
    <div className="p-4 sm:px-6 sm:py-4 border-b border-slate-200 bg-white space-y-3">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          role="tablist"
          aria-label="Filter study tasks by status"
          className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start max-w-full overflow-x-auto"
        >
          {filterTabs.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onFilterChange(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                  isActive
                    ? 'bg-white text-blue-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono tabular-nums ${
                    isActive ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-tasks" className="sr-only">
            Sort tasks by
          </label>
          <select
            id="sort-tasks"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as TaskSort)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 cursor-pointer"
          >
            <option value="dueDate">Sort: Due Date</option>
            <option value="priority">Sort: Priority</option>
            <option value="newest">Sort: Recently Added</option>
          </select>

          <label htmlFor="filter-subject" className="sr-only">
            Filter by subject
          </label>
          <select
            id="filter-subject"
            value={subjectFilter}
            onChange={(e) => onSubjectFilterChange(e.target.value)}
            className="px-3 py-1.5 text-xs font-medium bg-white border border-slate-300 rounded-lg text-slate-700 max-w-[160px] truncate focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 cursor-pointer"
          >
            <option value="all">All Subjects</option>
            {availableSubjects.map((subject) => (
              <option key={subject} value={subject}>
                {subject}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="relative">
        <Search
          className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search tasks by title or subject..."
          aria-label="Search tasks by title or subject"
          className="w-full pl-9 pr-9 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 transition-colors"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search query"
            className="p-1 text-slate-400 hover:text-slate-700 absolute right-2 top-1/2 -translate-y-1/2 rounded cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
