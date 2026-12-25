import type { Task } from './types';

type Guard<T> = (value: unknown) => value is T;

// Generics: bisa dipakai untuk tipe data apa pun.
export function loadList<T>(key: string, isValid: Guard<T>): T[] {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(data) ? data.filter(isValid) : [];
  } catch {
    return [];
  }
}

export function saveList<T>(key: string, items: T[]): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

export function isTask(value: unknown): value is Task {
  if (typeof value !== 'object' || value === null) return false;
  const t = value as Record<string, unknown>;
  return (
    typeof t.id === 'string' &&
    typeof t.title === 'string' &&
    typeof t.course === 'string' &&
    typeof t.deadline === 'string' &&
    typeof t.createdAt === 'number' &&
    (t.status === 'belum' || t.status === 'selesai')
  );
}