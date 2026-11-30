import { useEffect, useState, type SubmitEvent } from 'react';
import { loadTasks, saveTasks } from './storage';
import {
  ASSIGNEE_MAX, STATUSES, STATUS_LABEL, TITLE_MAX, validateTask,
  type Status, type Task,
} from './types';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(loadTasks);
  const [title, setTitle] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => saveTasks(tasks), [tasks]);

  function addTask(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    const err = validateTask(title, assignee);
    setError(err);
    if (err) return; // keep what the user typed so they can fix it
    const task: Task = {
      id: crypto.randomUUID(),
      title: title.trim(),
      assignee: assignee.trim() || undefined,
      status: 'todo',
      createdAt: new Date().toISOString(),
    };
    setTasks(prev => [...prev, task]);
    setTitle('');
    setAssignee('');
  }

  function move(id: string, to: Status) {
    setTasks(prev => prev.map(t => (t.id === id ? { ...t, status: to } : t)));
  }

  function remove(id: string) {
    setTasks(prev => prev.filter(t => t.id !== id));
  }

  return (
    <div className="app">
      <h1>Team Board</h1>

      <form className="add-form" onSubmit={addTask} noValidate>
        <input
          aria-label="Task title"
          placeholder="Task title (required)"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          aria-label="Assignee"
          placeholder="Assignee (optional)"
          value={assignee}
          maxLength={ASSIGNEE_MAX}
          onChange={e => setAssignee(e.target.value)}
        />
        <button type="submit">Add</button>
        <span className="counter">{title.trim().length}/{TITLE_MAX}</span>
      </form>
      {error && <p className="error" role="alert">{error}</p>}

      <div className="board">
        {STATUSES.map((status, i) => {
          const items = tasks.filter(t => t.status === status);
          return (
            <section key={status} className="column" data-status={status}>
              <h2>{STATUS_LABEL[status]} <span className="count">{items.length}</span></h2>
              {items.length === 0 && <p className="empty">No tasks</p>}
              {items.map(t => (
                <article key={t.id} className="card">
                  <p className="title">{t.title}</p>
                  <p className="meta">
                    {t.assignee ?? 'Unassigned'} · {new Date(t.createdAt).toLocaleDateString()}
                  </p>
                  <div className="actions">
                    {i > 0 && (
                      <button onClick={() => move(t.id, STATUSES[i - 1])} aria-label="Move left">←</button>
                    )}
                    {i < STATUSES.length - 1 && (
                      <button onClick={() => move(t.id, STATUSES[i + 1])} aria-label="Move right">→</button>
                    )}
                    <button className="delete" onClick={() => remove(t.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </section>
          );
        })}
      </div>
    </div>
  );
}
