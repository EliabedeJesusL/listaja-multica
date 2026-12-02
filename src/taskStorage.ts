export type Task = {
  id: string;
  title: string;
  completed: boolean;
};

export const TASKS_STORAGE_KEY = 'listaja.tasks';

export function readTasks(storage: Pick<Storage, 'getItem'>): Task[] {
  try {
    const savedTasks: unknown = JSON.parse(storage.getItem(TASKS_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(savedTasks)) return [];

    return savedTasks.flatMap((task): Task[] => {
      if (typeof task !== 'object' || task === null) return [];

      const savedTask = task as Record<string, unknown>;
      if (typeof savedTask.id !== 'string' || typeof savedTask.title !== 'string') return [];

      return [{
        id: savedTask.id,
        title: savedTask.title,
        // Tasks saved before TODO-2 do not have this field.
        completed: savedTask.completed === true,
      }];
    });
  } catch (error) {
    console.error('Failed to read tasks from localStorage:', error);
    return [];
  }
}

export function createTask(title: string): Task | null {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) return null;

  return { id: globalThis.crypto.randomUUID(), title: trimmedTitle, completed: false };
}

export function saveTasks(storage: Pick<Storage, 'setItem'>, tasks: Task[]): void {
  storage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}
