import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { deleteTask, getTask } from '../api/tasks';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StatusBadge } from '../components/StatusBadge';
import type { Task } from '../types/task';

export function TaskDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) {
      return;
    }

    const taskId = id;
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const response = await getTask(taskId);
        if (!cancelled) {
          setTask(response.data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof ApiError ? err.message : 'Unable to load task');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  async function handleDelete() {
    if (!id) {
      return;
    }
    setDeleting(true);
    try {
      await deleteTask(id);
      navigate('/');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to delete task');
      setConfirming(false);
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading task…</p>;
  }

  if (!task) {
    return (
      <div className="empty-state">
        <h1>Task not found</h1>
        <p>{error ?? 'This task is no longer available.'}</p>
        <Link to="/" className="button">
          Back to tasks
        </Link>
      </div>
    );
  }

  return (
    <section className="narrow">
      <p className="eyebrow">
        <Link to="/">Back to tasks</Link>
      </p>
      <div className="detail-header">
        <div>
          <h1>{task.title}</h1>
          <StatusBadge status={task.status} />
        </div>
        <div className="detail-actions">
          <Link to={`/tasks/${task._id}/edit`} className="button">
            Edit
          </Link>
          <button
            type="button"
            className="button button-danger"
            onClick={() => setConfirming(true)}
          >
            Delete
          </button>
        </div>
      </div>
      {error ? <p className="form-error">{error}</p> : null}
      <p className="detail-body">{task.description || 'No description'}</p>
      <dl className="meta-list">
        <div>
          <dt>Created</dt>
          <dd>{new Date(task.createdAt).toLocaleString()}</dd>
        </div>
        <div>
          <dt>Updated</dt>
          <dd>{new Date(task.updatedAt).toLocaleString()}</dd>
        </div>
      </dl>

      {confirming ? (
        <ConfirmDialog
          title="Delete this task?"
          message="This cannot be undone."
          confirmLabel="Delete task"
          busy={deleting}
          onConfirm={() => {
            void handleDelete();
          }}
          onCancel={() => setConfirming(false)}
        />
      ) : null}
    </section>
  );
}
