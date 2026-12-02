export type Priority = 'High' | 'Medium' | 'Low';

export type TaskFilter = 'all' | 'pending' | 'completed';

export type TaskSort = 'dueDate' | 'priority' | 'newest';

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueDate: string; // YYYY-MM-DD
  priority: Priority;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFormValues {
  title: string;
  subject: string;
  dueDate: string;
  priority: Priority;
}

export interface TaskFormErrors {
  title?: string;
  subject?: string;
  dueDate?: string;
  priority?: string;
}

export type FeedbackType = 'success' | 'info' | 'warning' | 'error';

export interface FeedbackMessage {
  id: string;
  type: FeedbackType;
  text: string;
  undoTask?: StudyTask;
}
