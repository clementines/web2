import { useState, type FormEvent } from 'react';
import { validateTaskInput, type FormErrors } from '../lib/validateTaskInput';
import {
  TASK_STATUSES,
  STATUS_LABELS,
  type TaskInput,
  type TaskStatus,
} from '../types/task';

type TaskFormProps = {
  initialValues?: Partial<TaskInput>;
  submitLabel: string;
  busy?: boolean;
  error?: string | null;
  onSubmit: (values: TaskInput) => Promise<void> | void;
};

const emptyValues: TaskInput = {
  title: '',
  description: '',
  status: 'todo',
};

export function TaskForm({
  initialValues,
  submitLabel,
  busy = false,
  error,
  onSubmit,
}: TaskFormProps) {
  const [values, setValues] = useState<TaskInput>({ ...emptyValues, ...initialValues });
  const [errors, setErrors] = useState<FormErrors>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextErrors = validateTaskInput(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    await onSubmit({
      title: values.title.trim(),
      description: values.description.trim(),
      status: values.status,
    });
  }

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="field">
        <label htmlFor="title">Title</label>
        <input
          id="title"
          name="title"
          value={values.title}
          maxLength={120}
          onChange={(event) =>
            setValues((current) => ({ ...current, title: event.target.value }))
          }
          aria-invalid={Boolean(errors.title)}
          aria-describedby={errors.title ? 'title-error' : undefined}
        />
        {errors.title ? (
          <p id="title-error" className="field-error">
            {errors.title}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows={5}
          value={values.description}
          maxLength={2000}
          onChange={(event) =>
            setValues((current) => ({ ...current, description: event.target.value }))
          }
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? 'description-error' : undefined}
        />
        {errors.description ? (
          <p id="description-error" className="field-error">
            {errors.description}
          </p>
        ) : null}
      </div>

      <div className="field">
        <label htmlFor="status">Status</label>
        <select
          id="status"
          name="status"
          value={values.status}
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              status: event.target.value as TaskStatus,
            }))
          }
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <button type="submit" className="button button-primary" disabled={busy}>
        {busy ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}
