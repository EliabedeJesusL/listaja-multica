import { useState } from 'react';
import type { FormEvent } from 'react';
import { createTask, readTasks, saveTasks } from './taskStorage';
import type { Task } from './taskStorage';

function App() {
  const [tasks, setTasks] = useState<Task[]>(() => readTasks(window.localStorage));
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const task = createTask(title);

    if (!task) {
      setError('Digite um título para adicionar uma tarefa.');
      return;
    }

    const updatedTasks = [...tasks, task];
    setTasks(updatedTasks);
    saveTasks(window.localStorage, updatedTasks);
    setTitle('');
    setError('');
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
              <li className="task-item" key={task.id}>
                <span className="task-bullet" aria-hidden="true" />
                <span>{task.title}</span>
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
