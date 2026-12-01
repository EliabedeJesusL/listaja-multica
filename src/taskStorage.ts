export type Task = {
  id: string;
  title: string;
};

export const TASKS_STORAGE_KEY = 'listaja.tasks';

export function readTasks(storage: Pick<Storage, 'getItem'>): Task[] {
  try {
    const savedTasks: unknown = JSON.parse(storage.getItem(TASKS_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(savedTasks)) return [];

    return savedTasks.filter(
      (task): task is Task =>
        typeof task === 'object' && task !== null &&
        typeof task.id === 'string' && typeof task.title === 'string',
    );
  } catch {
    return [];
  }
}

export function createTask(title: string): Task | null {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return null;

  return { id: globalThis.crypto.randomUUID(), title: trimmedTitle };
}

export function saveTasks(storage: Pick<Storage, 'setItem'>, tasks: Task[]): void {
  storage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}
