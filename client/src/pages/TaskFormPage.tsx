import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ApiError } from '../api/client';
import { createTask, getTask, updateTask } from '../api/tasks';
import { TaskForm } from '../components/TaskForm';
import type { Task, TaskInput } from '../types/task';

export function TaskFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const [task, setTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(isEdit);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  async function handleSubmit(values: TaskInput) {
    setBusy(true);
    setError(null);
    try {
      const response =
        isEdit && id ? await updateTask(id, values) : await createTask(values);
      navigate(`/tasks/${response.data._id}`);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to save task');
    } finally {
      setBusy(false);
    }
  }

  if (loading) {
    return <p className="muted">Loading task…</p>;
  }

  if (isEdit && !task) {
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
        <Link to={task ? `/tasks/${task._id}` : '/'}>Back</Link>
      </p>
      <h1>{isEdit ? 'Edit task' : 'New task'}</h1>
      <TaskForm
        key={task?._id ?? 'new'}
        initialValues={
          task
            ? {
                title: task.title,
                description: task.description,
                status: task.status,
              }
            : undefined
        }
        submitLabel={isEdit ? 'Save changes' : 'Create task'}
        busy={busy}
        error={error}
        onSubmit={handleSubmit}
      />
    </section>
  );
}
