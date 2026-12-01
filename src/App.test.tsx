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
});
