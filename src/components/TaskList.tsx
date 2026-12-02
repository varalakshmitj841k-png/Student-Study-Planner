import { BookOpen, Plus, RotateCcw } from 'lucide-react';
import { StudyTask, TaskFilter } from '../types/study';
import { TaskItem } from './TaskItem';

interface TaskListProps {
  tasks: StudyTask[];
  totalCount: number;
  completedCount: number;
  activeFilter: TaskFilter;
  hasActiveSearchOrSubject: boolean;
  editingTaskId: string | null;
  onToggleComplete: (id: string) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (id: string) => void;
  onResetFilters: () => void;
  onCreateFirstTask: () => void;
  onClearCompleted: () => void;
}

export function TaskList({
  tasks,
  totalCount,
  completedCount,
  activeFilter,
  hasActiveSearchOrSubject,
  editingTaskId,
  onToggleComplete,
  onEdit,
  onDelete,
  onResetFilters,
  onCreateFirstTask,
  onClearCompleted,
}: TaskListProps) {
  if (totalCount === 0) {
    return (
      <div className="px-6 py-16 text-center bg-white">
        <div className="mx-auto w-11 h-11 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
          <BookOpen className="w-5 h-5" aria-hidden="true" />
        </div>
        <h3 className="mt-4 font-display text-base font-semibold text-slate-900">
          No study tasks yet
        </h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">
          Add your upcoming assignments, readings, and exam reviews to keep your semester organized.
        </p>
        <div className="mt-6">
          <button
            type="button"
            onClick={onCreateFirstTask}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Add First Task</span>
          </button>
        </div>
      </div>
    );
  }

  if (tasks.length === 0) {
    const emptyTitle = hasActiveSearchOrSubject
      ? 'No matching tasks found'
      : activeFilter === 'pending'
        ? 'No pending tasks'
        : 'No completed tasks yet';

    const emptyCopy = hasActiveSearchOrSubject
      ? 'Try adjusting your search query, subject filter, or status tab.'
      : activeFilter === 'pending'
        ? 'You have completed every study task on your list.'
        : 'Mark any pending task as complete to track your progress here.';

    return (
      <div className="px-6 py-14 text-center bg-white">
        <h3 className="font-display text-base font-semibold text-slate-900">{emptyTitle}</h3>
        <p className="mt-1.5 text-sm text-slate-500 max-w-sm mx-auto">{emptyCopy}</p>
        <div className="mt-5">
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Show All Tasks</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <ul aria-label="Study tasks" className="divide-y divide-slate-200">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            isEditing={editingTaskId === task.id}
            onToggleComplete={onToggleComplete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ))}
      </ul>

      <div className="px-4 sm:px-6 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
        <span className="tabular-nums">
          Showing {tasks.length} of {totalCount} {totalCount === 1 ? 'task' : 'tasks'}
        </span>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="font-medium text-slate-600 hover:text-red-700 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
          >
            Clear completed ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
}
