import { beforeEach, describe, expect, it } from 'vitest';
import { createTask, readTasks, saveTasks, TASKS_STORAGE_KEY } from './taskStorage';

describe('task storage', () => {
  beforeEach(() => window.localStorage.clear());

  it('rejects titles that are empty or only whitespace', () => {
    expect(createTask('')).toBeNull();
    expect(createTask('   \t  ')).toBeNull();
  });

  it('trims a valid title before creating a task', () => {
    expect(createTask('  Comprar café  ')?.title).toBe('Comprar café');
  });

  it('saves and reads the task list from localStorage', () => {
    const task = { id: 'task-1', title: 'Estudar TypeScript', completed: false };
    saveTasks(window.localStorage, [task]);
    expect(window.localStorage.getItem(TASKS_STORAGE_KEY)).toContain('Estudar TypeScript');
    expect(readTasks(window.localStorage)).toEqual([task]);
  });

  it('loads TODO-1 tasks as pending when they have no completion field yet', () => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify([{ id: 'old-task', title: 'Tarefa antiga' }]));

    expect(readTasks(window.localStorage)).toEqual([
      { id: 'old-task', title: 'Tarefa antiga', completed: false },
    ]);
  });

  it('returns an empty list when saved data is invalid', () => {
    window.localStorage.setItem(TASKS_STORAGE_KEY, '{invalid');
    expect(readTasks(window.localStorage)).toEqual([]);
  });
});
