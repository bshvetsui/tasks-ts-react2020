export type Priority = 'low' | 'medium' | 'high';

export interface Attachment {
  id: string;
  label: string;
  url: string;
}

export interface ActivityEntry {
  id: string;
  createdAt: string;
  message: string;
}

export type PriorityFilter = Priority | 'all';

export interface LabelInfo {
  id: string;
  name: string;
  color: string;
}

export interface TaskItem {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  deadline: string;
  reminderAt?: string | null;
  labels: string[];
  completed: boolean;
  blocked: boolean;
  commentCount: number;
  attachments: Attachment[];
  watchers: string[];
  history: ActivityEntry[];
  pinned: boolean;
}

export interface Column {
  id: string;
  title: string;
  tasks: TaskItem[];
}

export interface BoardState {
  columns: Column[];
}
