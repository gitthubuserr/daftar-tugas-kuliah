import { nanoid } from 'nanoid';
import type { Filter, Task, TaskInput } from './types';

// Fungsi murni: tidak menyentuh DOM, sehingga mudah diuji.
export function addTask(tasks: Task[], input: TaskInput): Task[] {
  const task: Task = { ...input, id: nanoid(), status: 'belum', createdAt: Date.now() };
  return [...tasks, task];
}

export function updateTask(tasks: Task[], id: string, changes: TaskInput): Task[] {
  return tasks.map((t) => (t.id === id ? { ...t, ...changes } : t));
}

export function toggleStatus(tasks: Task[], id: string): Task[] {
  return tasks.map((t) =>
    t.id === id ? { ...t, status: t.status === 'belum' ? 'selesai' : 'belum' } : t,
  );
}

export function removeTask(tasks: Task[], id: string): Task[] {
  return tasks.filter((t) => t.id !== id);
}

export function filterTasks(tasks: Task[], filter: Filter): Task[] {
  const result = filter === 'semua' ? tasks : tasks.filter((t) => t.status === filter);
  return [...result].sort((a, b) => a.deadline.localeCompare(b.deadline));
}