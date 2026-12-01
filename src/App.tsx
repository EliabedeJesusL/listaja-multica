import { useState } from 'react';
import type { FormEvent } from 'react';
import { createTask, readTasks, saveTasks } from './taskStorage';
import type { Task } from './taskStorage';

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => readTasks(window.localStorage));
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [editError, setEditError] = useState('');

  function persistTasks(updatedTasks: Task[]) {
    setTasks(updatedTasks);
    saveTasks(window.localStorage, updatedTasks);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const task = createTask(title);

    if (!task) {
      setError('Digite um título para adicionar uma tarefa.');
      return;
    }

    persistTasks([...tasks, task]);
    setTitle('');
    setError('');
  }

  function toggleTask(taskId: string) {
    persistTasks(tasks.map((task) =>
      task.id === taskId ? { ...task, completed: !task.completed } : task,
    ));
  }

  function startEditing(task: Task) {
    setEditingTaskId(task.id);
    setEditingTitle(task.title);
    setEditError('');
  }

  function saveEdit(event: FormEvent<HTMLFormElement>, taskId: string) {
    event.preventDefault();
    const trimmedTitle = editingTitle.trim();
    if (!trimmedTitle) {
      setEditError('O título da tarefa não pode ficar vazio.');
      return;
    }

    persistTasks(tasks.map((task) =>
      task.id === taskId ? { ...task, title: trimmedTitle } : task,
    ));
    setEditingTaskId(null);
    setEditingTitle('');
    setEditError('');
  }

  function deleteTask(taskId: string) {
    persistTasks(tasks.filter((task) => task.id !== taskId));
    if (editingTaskId === taskId) {
      setEditingTaskId(null);
      setEditingTitle('');
      setEditError('');
    }
  }

  return (
    <main className="page-shell">
      <section className="task-card" aria-labelledby="page-title">
        <header className="page-header">
          <span className="eyebrow">SEU DIA, MAIS LEVE</span>
          <h1 id="page-title">Lista<span>Já</span></h1>
          <p>Um passo de cada vez. O que você precisa fazer?</p>
        </header>

        <form className="task-form" onSubmit={handleSubmit} noValidate>
          <label className="visually-hidden" htmlFor="task-title">Nova tarefa</label>
          <input
            id="task-title"
            name="title"
            type="text"
            placeholder="Ex.: planejar a semana"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'task-error' : undefined}
          />
          <button type="submit">Adicionar <span aria-hidden="true">+</span></button>
        </form>

        {error && <p className="form-error" id="task-error" role="alert">{error}</p>}

        <div className="list-heading">
          <h2>Suas tarefas</h2>
          <span className="task-count" aria-label={`${tasks.length} tarefas`}>{tasks.length}</span>
        </div>

        {tasks.length === 0 ? (
          <div className="empty-state">
            <span className="empty-mark" aria-hidden="true">✳</span>
            <p>Sua lista está livre por enquanto.</p>
            <span>Adicione uma tarefa para começar.</span>
          </div>
        ) : (
          <ul className="task-list" aria-label="Lista de tarefas">
            {tasks.map((task) => (
              <li className={`task-item${task.completed ? ' task-item-completed' : ''}`} key={task.id}>
                <input
                  className="task-checkbox"
                  type="checkbox"
                  checked={task.completed}
                  onChange={() => toggleTask(task.id)}
                  aria-label={task.completed ? `Reabrir ${task.title}` : `Concluir ${task.title}`}
                />
                {editingTaskId === task.id ? (
                  <form className="edit-form" onSubmit={(event) => saveEdit(event, task.id)}>
                    <label className="visually-hidden" htmlFor={`edit-${task.id}`}>Título da tarefa</label>
                    <input
                      id={`edit-${task.id}`}
                      value={editingTitle}
                      onChange={(event) => setEditingTitle(event.target.value)}
                      aria-invalid={Boolean(editError)}
                      aria-describedby={editError ? `edit-error-${task.id}` : undefined}
                      autoFocus
                    />
                    <button className="task-action" type="submit">Salvar</button>
                    <button className="task-action task-action-muted" type="button" onClick={() => setEditingTaskId(null)}>Cancelar</button>
                    {editError && <span className="form-error edit-error" id={`edit-error-${task.id}`} role="alert">{editError}</span>}
                  </form>
                ) : (
                  <>
                    <span className="task-title">{task.title}</span>
                    <div className="task-actions">
                      <button className="task-action" type="button" onClick={() => startEditing(task)} aria-label={`Editar ${task.title}`}>Editar</button>
                      <button className="task-action task-action-danger" type="button" onClick={() => deleteTask(task.id)} aria-label={`Remover ${task.title}`}>Remover</button>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
      <footer>Suas tarefas ficam salvas neste dispositivo.</footer>
    </main>
  );
}

export default App;
