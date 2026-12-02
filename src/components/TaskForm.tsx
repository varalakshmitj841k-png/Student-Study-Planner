import { FormEvent, RefObject, useEffect, useState } from 'react';
import { AlertCircle, Check, Plus, X } from 'lucide-react';
import { Priority, StudyTask, TaskFormErrors, TaskFormValues } from '../types/study';
import { COMMON_SUBJECTS, getLocalISODate } from '../utils/storage';

interface TaskFormProps {
  editingTask: StudyTask | null;
  titleInputRef: RefObject<HTMLInputElement | null>;
  onAddTask: (values: TaskFormValues) => void;
  onUpdateTask: (id: string, values: TaskFormValues) => void;
  onCancelEdit: () => void;
  onValidationError: (message: string) => void;
}

const PRIORITIES: { value: Priority; label: string; hint: string }[] = [
  { value: 'High', label: 'High', hint: 'Urgent exam or deadline' },
  { value: 'Medium', label: 'Medium', hint: 'Standard coursework' },
  { value: 'Low', label: 'Low', hint: 'Optional reading or prep' },
];

export function TaskForm({
  editingTask,
  titleInputRef,
  onAddTask,
  onUpdateTask,
  onCancelEdit,
  onValidationError,
}: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [dueDate, setDueDate] = useState(getLocalISODate(0));
  const [priority, setPriority] = useState<Priority>('Medium');
  const [errors, setErrors] = useState<TaskFormErrors>({});

  useEffect(() => {
    if (editingTask) {
      setTitle(editingTask.title);
      setSubject(editingTask.subject);
      setDueDate(editingTask.dueDate);
      setPriority(editingTask.priority);
      setErrors({});
    } else {
      setTitle('');
      setSubject('');
      setDueDate(getLocalISODate(0));
      setPriority('Medium');
      setErrors({});
    }
  }, [editingTask]);

  const validate = (): TaskFormErrors => {
    const nextErrors: TaskFormErrors = {};
    const trimmedTitle = title.trim();
    const trimmedSubject = subject.trim();

    if (!trimmedTitle) {
      nextErrors.title = 'Please enter a task title.';
    } else if (trimmedTitle.length < 2) {
      nextErrors.title = 'Task title must be at least 2 characters.';
    } else if (trimmedTitle.length > 120) {
      nextErrors.title = 'Task title must be 120 characters or fewer.';
    }

    if (!trimmedSubject) {
      nextErrors.subject = 'Please enter a subject or course name.';
    } else if (trimmedSubject.length < 2) {
      nextErrors.subject = 'Subject must be at least 2 characters.';
    }

    if (!dueDate) {
      nextErrors.dueDate = 'Please select a due date.';
    } else if (!/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) {
      nextErrors.dueDate = 'Please enter a valid due date.';
    }

    return nextErrors;
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validate();

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      const firstError =
        validationErrors.title || validationErrors.subject || validationErrors.dueDate || 'Please fix the highlighted fields.';
      onValidationError(firstError);
      return;
    }

    const cleanValues: TaskFormValues = {
      title: title.trim(),
      subject: subject.trim(),
      dueDate,
      priority,
    };

    if (editingTask) {
      onUpdateTask(editingTask.id, cleanValues);
    } else {
      onAddTask(cleanValues);
      setTitle('');
      setSubject('');
      setDueDate(getLocalISODate(0));
      setPriority('Medium');
    }
    setErrors({});
  };

  const handleReset = () => {
    if (editingTask) {
      onCancelEdit();
      return;
    }
    setTitle('');
    setSubject('');
    setDueDate(getLocalISODate(0));
    setPriority('Medium');
    setErrors({});
  };

  return (
    <section
      id="task-form-panel"
      aria-labelledby="task-form-heading"
      className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6"
    >
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <h2 id="task-form-heading" className="font-display text-lg font-semibold text-slate-900">
            {editingTask ? 'Edit Study Task' : 'Add Study Task'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-500">
            {editingTask
              ? 'Update the details below and save your changes.'
              : 'Plan an assignment, reading, or exam review session.'}
          </p>
        </div>

        {editingTask && (
          <button
            type="button"
            onClick={onCancelEdit}
            aria-label="Cancel editing task"
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <div>
          <label htmlFor="task-title" className="block text-sm font-medium text-slate-700 mb-1.5">
            Task Title <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            ref={titleInputRef}
            id="task-title"
            name="title"
            type="text"
            value={title}
            maxLength={120}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
            }}
            placeholder="e.g., Review Chapter 5 lecture notes"
            aria-invalid={Boolean(errors.title)}
            aria-describedby={errors.title ? 'task-title-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 ${
              errors.title ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.title && (
            <p id="task-title-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.title}</span>
            </p>
          )}
        </div>

        <div>
          <label htmlFor="task-subject" className="block text-sm font-medium text-slate-700 mb-1.5">
            Subject / Course <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="task-subject"
            name="subject"
            type="text"
            list="common-subjects-list"
            value={subject}
            maxLength={60}
            onChange={(e) => {
              setSubject(e.target.value);
              if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
            }}
            placeholder="e.g., Computer Science"
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'task-subject-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm bg-white border rounded-lg text-slate-900 placeholder:text-slate-400 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 ${
              errors.subject ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          <datalist id="common-subjects-list">
            {COMMON_SUBJECTS.map((item) => (
              <option key={item} value={item} />
            ))}
          </datalist>
          {errors.subject ? (
            <p id="task-subject-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.subject}</span>
            </p>
          ) : (
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
              <span>Quick fill:</span>
              {COMMON_SUBJECTS.slice(0, 3).map((item, idx) => (
                <span key={item} className="inline-flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubject(item);
                      if (errors.subject) setErrors((prev) => ({ ...prev, subject: undefined }));
                    }}
                    className="text-blue-700 hover:text-blue-900 hover:underline cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
                  >
                    {item}
                  </button>
                  {idx < 2 && <span aria-hidden="true" className="text-slate-300">·</span>}
                </span>
              ))}
            </div>
          )}
        </div>

        <div>
          <label htmlFor="task-due-date" className="block text-sm font-medium text-slate-700 mb-1.5">
            Due Date <span className="text-red-600" aria-hidden="true">*</span>
          </label>
          <input
            id="task-due-date"
            name="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => {
              setDueDate(e.target.value);
              if (errors.dueDate) setErrors((prev) => ({ ...prev, dueDate: undefined }));
            }}
            aria-invalid={Boolean(errors.dueDate)}
            aria-describedby={errors.dueDate ? 'task-date-error' : undefined}
            className={`w-full px-3.5 py-2.5 text-sm font-mono bg-white border rounded-lg text-slate-900 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-700 ${
              errors.dueDate ? 'border-red-500' : 'border-slate-300'
            }`}
          />
          {errors.dueDate && (
            <p id="task-date-error" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.dueDate}</span>
            </p>
          )}
        </div>

        <div>
          <span id="task-priority-label" className="block text-sm font-medium text-slate-700 mb-1.5">
            Priority Level
          </span>
          <div
            role="radiogroup"
            aria-labelledby="task-priority-label"
            className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg"
          >
            {PRIORITIES.map((option) => {
              const isSelected = priority === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setPriority(option.value)}
                  className={`py-2 px-3 text-xs font-semibold rounded-md transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-white text-blue-700 shadow-xs ring-1 ring-slate-200/80'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {PRIORITIES.find((p) => p.value === priority)?.hint}
          </p>
        </div>

        <div className="pt-2 flex items-center gap-2.5">
          <button
            type="submit"
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white bg-blue-700 hover:bg-blue-800 active:bg-blue-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            {editingTask ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Save Changes</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Add Task</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 hover:text-slate-900 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {editingTask ? 'Cancel' : 'Reset'}
          </button>
        </div>
      </form>
    </section>
  );
}
