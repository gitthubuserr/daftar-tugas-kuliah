import './style.css';
import { config } from './config';
import { isTask, loadList, saveList } from './storage';
import { addTask, filterTasks, removeTask, toggleStatus, updateTask } from './tasks';
import type { Filter, Task, TaskInput } from './types';

const STORAGE_KEY = 'daftar-tugas-kuliah';

//  Generics: ambil elemen DOM dengan tipe yang tepat.
function getElement<T extends Element>(selector: string): T {
  const el = document.querySelector<T>(selector);
  if (!el) throw new Error(`Elemen tidak ditemukan: ${selector}`);
  return el;
}

const form = getElement<HTMLFormElement>('#task-form');
const titleInput = getElement<HTMLInputElement>('#title');
const courseInput = getElement<HTMLInputElement>('#course');
const deadlineInput = getElement<HTMLInputElement>('#deadline');
const submitButton = getElement<HTMLButtonElement>('#submit-btn');
const cancelButton = getElement<HTMLButtonElement>('#cancel-btn');
const list = getElement<HTMLUListElement>('#task-list');
const emptyState = getElement<HTMLParagraphElement>('#empty-state');
const summary = getElement<HTMLParagraphElement>('#app-summary');
const filterButtons = document.querySelectorAll<HTMLButtonElement>('[data-filter]');

let tasks: Task[] = loadList(STORAGE_KEY, isTask);
let activeFilter: Filter = 'semua';
let editingId: string | null = null;

function commit(next: Task[]): void {
  tasks = next;
  const saved = saveList(STORAGE_KEY, tasks);
  render();
  if (!saved) summary.textContent = 'Peringatan: data tidak bisa disimpan di browser ini.';
}

function createButton(label: string, className: string, onClick: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.className = className;
  button.addEventListener('click', onClick);
  return button;
}

// textContent (bukan innerHTML) mencegah serangan XSS dari input pengguna.
function createItem(task: Task): HTMLLIElement {
  const item = document.createElement('li');
  item.className = `card task ${task.status}`;

  const title = document.createElement('h2');
  title.textContent = task.title;

  const meta = document.createElement('p');
  const date = new Date(`${task.deadline}T00:00:00`).toLocaleDateString('id-ID', {
    dateStyle: 'long',
  });
  meta.textContent = `${task.course} · Tenggat ${date}`;

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = task.status === 'selesai' ? 'Selesai' : 'Belum Selesai';

  const actions = document.createElement('div');
  actions.className = 'actions';
  actions.append(
    createButton(task.status === 'selesai' ? 'Batalkan selesai' : 'Tandai selesai', '', () =>
      commit(toggleStatus(tasks, task.id)),
    ),
    createButton('Edit', 'secondary', () => startEdit(task)),
    createButton('Hapus', 'danger', () => {
      if (!confirm(`Hapus tugas "${task.title}"?`)) return;
      if (editingId === task.id) resetForm();
      commit(removeTask(tasks, task.id));
    }),
  );

  item.append(badge, title, meta, actions);
  return item;
}

function render(): void {
  const visible = filterTasks(tasks, activeFilter);
  list.replaceChildren(...visible.map(createItem));
  emptyState.hidden = visible.length > 0;

  const done: number = tasks.filter((t) => t.status === 'selesai').length;
  summary.textContent = `${done} dari ${tasks.length} tugas selesai`;
}

function startEdit(task: Task): void {
  editingId = task.id;
  titleInput.value = task.title;
  courseInput.value = task.course;
  deadlineInput.value = task.deadline;
  submitButton.textContent = 'Simpan perubahan';
  cancelButton.hidden = false;
  titleInput.focus();
}

function resetForm(): void {
  editingId = null;
  form.reset();
  submitButton.textContent = 'Tambah tugas';
  cancelButton.hidden = true;
}

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const input: TaskInput = {
    title: titleInput.value.trim(),
    course: courseInput.value.trim(),
    deadline: deadlineInput.value,
  };
  if (!input.title || !input.course || !input.deadline) {
    alert('Semua kolom wajib diisi.');
    return;
  }
  const next = editingId ? updateTask(tasks, editingId, input) : addTask(tasks, input);
  resetForm();
  commit(next);
});

cancelButton.addEventListener('click', resetForm);

filterButtons.forEach((button) => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.filter as Filter;
    filterButtons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    render();
  });
});

document.title = config.appName;
getElement<HTMLHeadingElement>('#app-title').textContent = config.appName;
getElement<HTMLElement>('#app-version').textContent = `Versi ${config.appVersion}`;
render();
