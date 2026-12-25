import { describe, expect, it } from 'vitest';
import { addTask, filterTasks, removeTask, toggleStatus, updateTask } from './tasks';

const input = { title: 'Laporan', course: 'PAW', deadline: '2027-01-05' };

describe('pengelolaan tugas', () => {
  it('menambah tugas dengan status belum', () => {
    const [task] = addTask([], input);
    expect(task).toMatchObject({ ...input, status: 'belum' });
  });

  it('mengedit, mengubah status, memfilter, dan menghapus', () => {
    let tasks = addTask([], input);
    const { id } = tasks[0]!;
    tasks = updateTask(tasks, id, { ...input, title: 'Laporan akhir' });
    expect(tasks[0]?.title).toBe('Laporan akhir');
    tasks = toggleStatus(tasks, id);
    expect(filterTasks(tasks, 'selesai')).toHaveLength(1);
    expect(filterTasks(tasks, 'belum')).toHaveLength(0);
    expect(removeTask(tasks, id)).toEqual([]);
  });
});