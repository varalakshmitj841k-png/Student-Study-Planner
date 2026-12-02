import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Header } from './components/Header';
import { StatsStrip } from './components/StatsStrip';
import { TaskFilters } from './components/TaskFilters';
import { TaskForm } from './components/TaskForm';
import { TaskList } from './components/TaskList';
import { ToastBanner } from './components/ToastBanner';
import {
  FeedbackMessage,
  FeedbackType,
  Priority,
  StudyTask,
  TaskFilter,
  TaskFormValues,
  TaskSort,
} from './types/study';
import { generateTaskId, loadTasks, saveTasks } from './utils/storage';

const PRIORITY_RANK: Record<Priority, number> = {
  High: 0,
  Medium: 1,
  Low: 2,
};

export default function App() {
  const [tasks, setTasks] = useState<StudyTask[]>(() => loadTasks());
  const [activeFilter, setActiveFilter] = useState<TaskFilter>('all');
  const [subjectFilter, setSubjectFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<TaskSort>('dueDate');
  const [editingTask, setEditingTask] = useState<StudyTask | null>(null);
  const [feedback, setFeedback] = useState<FeedbackMessage | null>(null);

  const titleInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);

  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => {
      setFeedback(null);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  const showFeedback = useCallback(
    (type: FeedbackType, text: string, undoTask?: StudyTask) => {
      setFeedback({
        id: generateTaskId(),
        type,
        text,
        undoTask,
      });
    },
    [],
  );

  const focusForm = useCallback(() => {
    const panel = document.getElementById('task-form-panel');
    if (panel && window.innerWidth < 1024) {
      panel.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    window.setTimeout(() => {
      titleInputRef.current?.focus();
    }, 80);
  }, []);

  const handleNewTaskClick = useCallback(() => {
    setEditingTask(null);
    focusForm();
  }, [focusForm]);

  const handleAddTask = useCallback(
    (values: TaskFormValues) => {
      const now = new Date().toISOString();
      const newTask: StudyTask = {
        id: generateTaskId(),
        title: values.title,
        subject: values.subject,
        dueDate: values.dueDate,
        priority: values.priority,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      setTasks((prev) => [newTask, ...prev]);
      if (activeFilter === 'completed') {
        setActiveFilter('all');
      }
      showFeedback('success', `Task added: "${newTask.title}"`);
    },
    [activeFilter, showFeedback],
  );

  const handleStartEdit = useCallback(
    (task: StudyTask) => {
      setEditingTask(task);
      focusForm();
    },
    [focusForm],
  );

  const handleUpdateTask = useCallback(
    (id: string, values: TaskFormValues) => {
      const now = new Date().toISOString();
      setTasks((prev) =>
        prev.map((task) =>
          task.id === id
            ? {
                ...task,
                title: values.title,
                subject: values.subject,
                dueDate: values.dueDate,
                priority: values.priority,
                updatedAt: now,
              }
            : task,
        ),
      );
      setEditingTask(null);
      showFeedback('success', `Task updated: "${values.title}"`);
    },
    [showFeedback],
  );

  const handleCancelEdit = useCallback(() => {
    setEditingTask(null);
  }, []);

  const handleToggleComplete = useCallback(
    (id: string) => {
      let toggledTitle = '';
      let nextCompleted = false;

      setTasks((prev) =>
        prev.map((task) => {
          if (task.id !== id) return task;
          toggledTitle = task.title;
          nextCompleted = !task.completed;
          return {
            ...task,
            completed: nextCompleted,
            updatedAt: new Date().toISOString(),
          };
        }),
      );

      if (toggledTitle) {
        showFeedback(
          'info',
          nextCompleted
            ? `Completed "${toggledTitle}"`
            : `Marked "${toggledTitle}" as pending`,
        );
      }
    },
    [showFeedback],
  );

  const handleDeleteTask = useCallback(
    (id: string) => {
      const target = tasks.find((task) => task.id === id);
      if (!target) return;

      setTasks((prev) => prev.filter((task) => task.id !== id));
      if (editingTask?.id === id) {
        setEditingTask(null);
      }
      showFeedback('warning', `Task deleted: "${target.title}"`, target);
    },
    [editingTask, showFeedback, tasks],
  );

  const handleUndoDelete = useCallback(() => {
    const taskToRestore = feedback?.undoTask;
    if (!taskToRestore) return;

    setTasks((prev) => {
      if (prev.some((item) => item.id === taskToRestore.id)) return prev;
      return [taskToRestore, ...prev];
    });
    showFeedback('success', `Restored "${taskToRestore.title}"`);
  }, [feedback, showFeedback]);

  const handleClearCompleted = useCallback(() => {
    const completedItems = tasks.filter((task) => task.completed);
    if (completedItems.length === 0) return;

    setTasks((prev) => prev.filter((task) => !task.completed));
    if (editingTask && editingTask.completed) {
      setEditingTask(null);
    }
    showFeedback(
      'info',
      `Cleared ${completedItems.length} completed ${
        completedItems.length === 1 ? 'task' : 'tasks'
      }`,
    );
  }, [editingTask, showFeedback, tasks]);

  const handleResetFilters = useCallback(() => {
    setActiveFilter('all');
    setSubjectFilter('all');
    setSearchQuery('');
  }, []);

  const handleValidationError = useCallback(
    (message: string) => {
      showFeedback('error', message);
    },
    [showFeedback],
  );

  const counts = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((task) => task.completed).length;
    const pending = total - completed;
    return { all: total, pending, completed };
  }, [tasks]);

  const availableSubjects = useMemo(() => {
    const unique = new Set(tasks.map((task) => task.subject));
    return Array.from(unique).sort((a, b) => a.localeCompare(b));
  }, [tasks]);

  // Reset subject filter if the selected subject no longer has any tasks
  useEffect(() => {
    if (subjectFilter !== 'all' && !availableSubjects.includes(subjectFilter)) {
      setSubjectFilter('all');
    }
  }, [availableSubjects, subjectFilter]);

  const filteredTasks = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = tasks.filter((task) => {
      if (activeFilter === 'pending' && task.completed) return false;
      if (activeFilter === 'completed' && !task.completed) return false;
      if (subjectFilter !== 'all' && task.subject !== subjectFilter) return false;
      if (normalizedQuery) {
        const matchesTitle = task.title.toLowerCase().includes(normalizedQuery);
        const matchesSubject = task.subject.toLowerCase().includes(normalizedQuery);
        if (!matchesTitle && !matchesSubject) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'dueDate') {
        const dateDiff = a.dueDate.localeCompare(b.dueDate);
        if (dateDiff !== 0) return dateDiff;
        return PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
      }
      if (sortBy === 'priority') {
        const rankDiff = PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
        if (rankDiff !== 0) return rankDiff;
        return a.dueDate.localeCompare(b.dueDate);
      }
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [tasks, activeFilter, subjectFilter, searchQuery, sortBy]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    [],
  );

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <Header
        activeFilter={activeFilter}
        onSelectFilter={(filter) => {
          setActiveFilter(filter);
          const listSection = document.getElementById('task-list-panel');
          if (listSection && window.innerWidth < 1024) {
            listSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }}
        onNewTaskClick={handleNewTaskClick}
      />

      <main id="study-workspace" className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
              Daily Study Planner
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Organize coursework, track deadlines, and focus on what is due next.
            </p>
          </div>
          <p className="text-xs sm:text-sm font-medium text-slate-500 tabular-nums shrink-0">
            {todayFormatted}
          </p>
        </div>

        <StatsStrip
          totalCount={counts.all}
          pendingCount={counts.pending}
          completedCount={counts.completed}
        />

        <ToastBanner
          feedback={feedback}
          onDismiss={() => setFeedback(null)}
          onUndoDelete={handleUndoDelete}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 lg:sticky lg:top-22">
            <TaskForm
              editingTask={editingTask}
              titleInputRef={titleInputRef}
              onAddTask={handleAddTask}
              onUpdateTask={handleUpdateTask}
              onCancelEdit={handleCancelEdit}
              onValidationError={handleValidationError}
            />
          </div>

          <section
            id="task-list-panel"
            aria-label="Study task list"
            className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden"
          >
            <TaskFilters
              activeFilter={activeFilter}
              onFilterChange={setActiveFilter}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              subjectFilter={subjectFilter}
              onSubjectFilterChange={setSubjectFilter}
              availableSubjects={availableSubjects}
              sortBy={sortBy}
              onSortChange={setSortBy}
              counts={counts}
            />

            <TaskList
              tasks={filteredTasks}
              totalCount={counts.all}
              completedCount={counts.completed}
              activeFilter={activeFilter}
              hasActiveSearchOrSubject={
                searchQuery.trim().length > 0 || subjectFilter !== 'all'
              }
              editingTaskId={editingTask?.id ?? null}
              onToggleComplete={handleToggleComplete}
              onEdit={handleStartEdit}
              onDelete={handleDeleteTask}
              onResetFilters={handleResetFilters}
              onCreateFirstTask={handleNewTaskClick}
              onClearCompleted={handleClearCompleted}
            />
          </section>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>ScholarPlan — Academic Task Manager</p>
          <p>Tasks are saved automatically in your browser.</p>
        </div>
      </footer>
    </div>
  );
}
