import type { TaskInput } from '../types/task';

export type FormErrors = {
  title?: string;
  description?: string;
};

export function validateTaskInput(values: TaskInput): FormErrors {
  const errors: FormErrors = {};
  const title = values.title.trim();
  if (!title) {
    errors.title = 'Title is required';
  } else if (title.length > 120) {
    errors.title = 'Title must be 120 characters or fewer';
  }

  if (values.description.trim().length > 2000) {
    errors.description = 'Description must be 2000 characters or fewer';
  }

  return errors;
}
