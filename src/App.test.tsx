import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import App from './App';

describe('task list', () => {
  beforeEach(() => {
    cleanup();
    window.localStorage.clear();
  });

  it('adds and lists a task, then restores it after remount', () => {
    const { unmount } = render(<App />);
    fireEvent.change(screen.getByLabelText('Nova tarefa'), { target: { value: '  Fazer compras  ' } });
    fireEvent.click(screen.getByRole('button', { name: /adicionar/i }));
    expect(screen.getByText('Fazer compras')).toBeInTheDocument();
    expect(screen.getByLabelText('Nova tarefa')).toHaveValue('');
    unmount();
    render(<App />);
    expect(screen.getByText('Fazer compras')).toBeInTheDocument();
  });

  it('shows an error and does not save an empty title', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Nova tarefa'), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: /adicionar/i }));
    expect(screen.getByRole('alert')).toHaveTextContent('Digite um título');
    expect(window.localStorage.getItem('listaja.tasks')).toBeNull();
  });

  it('completes a task and keeps its state after remount', () => {
    window.localStorage.setItem('listaja.tasks', JSON.stringify([
      { id: 'task-1', title: 'Estudar Multica', completed: false },
    ]));
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Concluir Estudar Multica' }));
    expect(screen.getByRole('checkbox', { name: 'Reabrir Estudar Multica' })).toBeChecked();
    expect(JSON.parse(window.localStorage.getItem('listaja.tasks') ?? '[]')[0].completed).toBe(true);

    unmount();
    render(<App />);
    expect(screen.getByRole('checkbox', { name: 'Reabrir Estudar Multica' })).toBeChecked();
  });

  it('edits a task title and persists the new title after remount', () => {
    window.localStorage.setItem('listaja.tasks', JSON.stringify([
      { id: 'task-1', title: 'Estudar Multica', completed: false },
    ]));
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Editar Estudar Multica' }));
    fireEvent.change(screen.getByLabelText('Título da tarefa'), { target: { value: 'Revisar Multica' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(screen.getByText('Revisar Multica')).toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('listaja.tasks') ?? '[]')[0].title).toBe('Revisar Multica');

    unmount();
    render(<App />);
    expect(screen.getByText('Revisar Multica')).toBeInTheDocument();
  });

  it('does not save an empty edit', () => {
    window.localStorage.setItem('listaja.tasks', JSON.stringify([
      { id: 'task-1', title: 'Estudar Multica', completed: false },
    ]));
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Editar Estudar Multica' }));
    fireEvent.change(screen.getByLabelText('Título da tarefa'), { target: { value: '   ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(screen.getByRole('alert')).toHaveTextContent('não pode ficar vazio');
    expect(JSON.parse(window.localStorage.getItem('listaja.tasks') ?? '[]')[0].title).toBe('Estudar Multica');
  });

  it('removes a task and keeps it removed after remount', () => {
    window.localStorage.setItem('listaja.tasks', JSON.stringify([
      { id: 'task-1', title: 'Revisar Multica', completed: false },
    ]));
    const { unmount } = render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Remover Revisar Multica' }));
    expect(screen.queryByText('Revisar Multica')).not.toBeInTheDocument();
    expect(JSON.parse(window.localStorage.getItem('listaja.tasks') ?? '[]')).toEqual([]);

    unmount();
    render(<App />);
    expect(screen.queryByText('Revisar Multica')).not.toBeInTheDocument();
  });
});
