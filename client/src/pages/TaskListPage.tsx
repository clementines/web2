import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { listTasks } from '../api/tasks';
import { ApiError } from '../api/client';
import { StatusBadge } from '../components/StatusBadge';
import {
  STATUS_LABELS,
  TASK_STATUSES,
  type Task,
  type TaskStatus,
} from '../types/task';

export function TaskListPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState<TaskStatus | ''>('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await listTasks({
          q: query.trim() || undefined,
          status,
          page,
          limit: 10,
          sort: '-createdAt',
        });
        if (!cancelled) {
          setTasks(response.data);
          setTotalPages(response.meta.totalPages);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Unable to load tasks');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    const handle = window.setTimeout(() => {
      void load();
    }, 200);

    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [page, query, status]);

  return (
    <section>
      <div className="page-heading">
        <div>
          <h1>All tasks</h1>
          <p>Create, filter, and update work from one place.</p>
        </div>
      </div>

      <form
        className="filters"
        onSubmit={(event) => {
          event.preventDefault();
        }}
      >
        <div className="field">
          <label htmlFor="search">Search</label>
          <input
            id="search"
            value={query}
            onChange={(event) => {
              setPage(1);
              setQuery(event.target.value);
            }}
            placeholder="Search title or description"
          />
        </div>
        <div className="field">
          <label htmlFor="status-filter">Status</label>
          <select
            id="status-filter"
            value={status}
            onChange={(event) => {
              setPage(1);
              setStatus(event.target.value as TaskStatus | '');
            }}
          >
            <option value="">All statuses</option>
            {TASK_STATUSES.map((value) => (
              <option key={value} value={value}>
                {STATUS_LABELS[value]}
              </option>
            ))}
          </select>
        </div>
      </form>

      {loading ? <p className="muted">Loading tasks…</p> : null}
      {error ? <p className="form-error">{error}</p> : null}

      {!loading && !error && tasks.length === 0 ? (
        <div className="empty-state">
          <h2>No tasks yet</h2>
          <p>Create a task to start tracking work.</p>
          <Link to="/tasks/new" className="button button-primary">
            Create a task
          </Link>
        </div>
      ) : null}

      {!loading && tasks.length > 0 ? (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task._id}>
              <Link to={`/tasks/${task._id}`} className="task-card">
                <div className="task-card-top">
                  <h2>{task.title}</h2>
                  <StatusBadge status={task.status} />
                </div>
                <p>{task.description || 'No description'}</p>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {totalPages > 1 ? (
        <div className="pagination">
          <button
            type="button"
            className="button"
            disabled={page <= 1}
            onClick={() => setPage((current) => current - 1)}
          >
            Previous
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="button"
            disabled={page >= totalPages}
            onClick={() => setPage((current) => current + 1)}
          >
            Next
          </button>
        </div>
      ) : null}
    </section>
  );
}
