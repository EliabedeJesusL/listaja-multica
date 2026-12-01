import { beforeEach, describe, expect, it } from 'vitest';
import { createTask, readTasks, saveTasks, TASKS_STORAGE_KEY } from './taskStorage';

describe('task storage', () => {
  beforeEach(() => localStorage.clear());

  it('rejects titles that are empty or only whitespace', () => {
    expect(createTask('')).toBeNull();
    expect(createTask('   \t  ')).toBeNull();
  });

  it('trims a valid title before creating a task', () => {
    expect(createTask('  Comprar café  ')?.title).toBe('Comprar café');
  });

  it('saves and reads the task list from localStorage', () => {
    const task = { id: 'task-1', title: 'Estudar TypeScript' };
    saveTasks(localStorage, [task]);
    expect(localStorage.getItem(TASKS_STORAGE_KEY)).toContain('Estudar TypeScript');
    expect(readTasks(localStorage)).toEqual([task]);
  });

  it('returns an empty list when saved data is invalid', () => {
    localStorage.setItem(TASKS_STORAGE_KEY, '{invalid');
    expect(readTasks(localStorage)).toEqual([]);
  });
});
