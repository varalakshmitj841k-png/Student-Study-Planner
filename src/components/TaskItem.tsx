import { Check, Pencil, Trash2 } from 'lucide-react';
import { Priority, StudyTask } from '../types/study';
import { formatDisplayDate, getDueStatus } from '../utils/storage';

interface TaskItemProps {
  task: StudyTask;
  isEditing: boolean;
  onToggleComplete: (id: string) => void;
  onEdit: (task: StudyTask) => void;
  onDelete: (id: string) => void;
}

const PRIORITY_TEXT_STYLES: Record<Priority, string> = {
  High: 'text-red-700 font-semibold',
  Medium: 'text-amber-700 font-medium',
  Low: 'text-blue-700 font-medium',
};

export function TaskItem({
  task,
  isEditing,
  onToggleComplete,
  onEdit,
  onDelete,
}: TaskItemProps) {
  const dueStatus = getDueStatus(task.dueDate, task.completed);
  const formattedDate = formatDisplayDate(task.dueDate);

  const dueStatusLabel =
    dueStatus === 'overdue'
      ? 'Overdue'
      : dueStatus === 'today'
        ? 'Due today'
        : dueStatus === 'soon'
          ? 'Due tomorrow'
          : null;

  return (
    <li
      className={`px-4 sm:px-6 py-4 transition-colors duration-150 ${
        isEditing
          ? 'bg-blue-50/70'
          : task.completed
            ? 'bg-slate-50/50 hover:bg-slate-50'
            : 'bg-white hover:bg-slate-50/80'
      }`}
    >
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={() => onToggleComplete(task.id)}
            aria-label={
              task.completed
                ? `Mark "${task.title}" as pending`
                : `Mark "${task.title}" as completed`
            }
            aria-pressed={task.completed}
            className="w-10 h-10 -ml-2 -mt-1.5 flex items-center justify-center rounded-lg shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 group"
          >
            <span
              className={`w-5 h-5 rounded-md border flex items-center justify-center transition-colors duration-150 ${
                task.completed
                  ? 'bg-blue-700 border-blue-700 text-white'
                  : 'bg-white border-slate-300 group-hover:border-blue-600'
              }`}
            >
              {task.completed && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
            </span>
          </button>

          <div className="min-w-0 flex-1">
            <p
              className={`text-sm sm:text-base font-medium leading-snug break-words ${
                task.completed ? 'line-through text-slate-400' : 'text-slate-900'
              }`}
            >
              {task.title}
            </p>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span className="font-medium text-slate-700">{task.subject}</span>

              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>

              <span className="font-mono tabular-nums text-slate-600">
                Due {formattedDate}
              </span>

              {dueStatusLabel && (
                <>
                  <span aria-hidden="true" className="text-slate-300">
                    ·
                  </span>
                  <span
                    className={
                      dueStatus === 'overdue'
                        ? 'font-semibold text-red-700'
                        : dueStatus === 'today'
                          ? 'font-semibold text-amber-700'
                          : 'font-medium text-blue-700'
                    }
                  >
                    {dueStatusLabel}
                  </span>
                </>
              )}

              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>

              <span className={PRIORITY_TEXT_STYLES[task.priority]}>
                {task.priority} priority
              </span>

              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>

              <span className={task.completed ? 'text-emerald-700 font-medium' : 'text-slate-500'}>
                {task.completed ? 'Completed' : 'Pending'}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              isEditing
                ? 'bg-blue-700 text-white'
                : 'text-slate-600 hover:text-blue-700 hover:bg-blue-50'
            }`}
          >
            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{isEditing ? 'Editing' : 'Edit'}</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete "${task.title}"`}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Delete</span>
          </button>
        </div>
      </div>
    </li>
  );
}
