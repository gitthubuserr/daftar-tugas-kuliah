// Type alias + union type
export type TaskStatus = 'belum' | 'selesai';
export type Filter = TaskStatus | 'semua';

// Interface dengan primitive types
export interface Task {
  id: string;
  title: string;
  course: string;
  deadline: string; // format YYYY-MM-DD
  status: TaskStatus;
  createdAt: number;
}

export type TaskInput = Pick<Task, 'title' | 'course' | 'deadline'>;