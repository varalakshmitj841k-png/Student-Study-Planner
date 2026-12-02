import { Priority, StudyTask } from '../types/study';

const STORAGE_KEY = 'scholarplan_study_tasks_v1';

export const COMMON_SUBJECTS: string[] = [
  'Computer Science',
  'Calculus II',
  'Organic Chemistry',
  'Macroeconomics',
  'Academic Writing',
  'Physics',
];

export function getLocalISODate(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function createSampleTasks(): StudyTask[] {
  const now = new Date().toISOString();
  return [
    {
      id: 'sample-1',
      title: 'Complete Binary Search Tree lab report',
      subject: 'Computer Science',
      dueDate: getLocalISODate(0),
      priority: 'High',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-2',
      title: 'Solve Chapter 7 integration practice set',
      subject: 'Calculus II',
      dueDate: getLocalISODate(1),
      priority: 'High',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-3',
      title: 'Review stereochemistry reaction mechanisms',
      subject: 'Organic Chemistry',
      dueDate: getLocalISODate(3),
      priority: 'Medium',
      completed: false,
      createdAt: now,
      updatedAt: now,
    },
    {
      id: 'sample-4',
      title: 'Draft thesis outline for research essay',
      subject: 'Academic Writing',
      dueDate: getLocalISODate(-1),
      priority: 'Low',
      completed: true,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function isValidPriority(value: unknown): value is Priority {
  return value === 'High' || value === 'Medium' || value === 'Low';
}

function isValidTask(item: unknown): item is StudyTask {
  if (!item || typeof item !== 'object') return false;
  const candidate = item as Record<string, unknown>;
  return (
    typeof candidate.id === 'string' &&
    typeof candidate.title === 'string' &&
    typeof candidate.subject === 'string' &&
    typeof candidate.dueDate === 'string' &&
    isValidPriority(candidate.priority) &&
    typeof candidate.completed === 'boolean'
  );
}

export function loadTasks(): StudyTask[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      const initial = createSampleTasks();
      saveTasks(initial);
      return initial;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidTask);
  } catch {
    return [];
  }
}

export function saveTasks(tasks: StudyTask[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function formatDisplayDate(isoDate: string): string {
  const parts = isoDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return isoDate;
  }
  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export type DueStatus = 'overdue' | 'today' | 'soon' | 'scheduled' | 'completed';

export function getDueStatus(isoDate: string, completed: boolean): DueStatus {
  if (completed) return 'completed';
  const todayStr = getLocalISODate(0);
  const tomorrowStr = getLocalISODate(1);
  if (isoDate < todayStr) return 'overdue';
  if (isoDate === todayStr) return 'today';
  if (isoDate === tomorrowStr) return 'soon';
  return 'scheduled';
}

export function generateTaskId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `task-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
