import type {
  TaskInput,
  TaskListResponse,
  TaskResponse,
  TaskStatus,
} from '../types/task';
import { apiRequest } from './client';

export type ListTasksParams = {
  status?: TaskStatus | '';
  q?: string;
  page?: number;
  limit?: number;
  sort?: string;
};

export function listTasks(params: ListTasksParams = {}) {
  const search = new URLSearchParams();
  if (params.status) search.set('status', params.status);
  if (params.q) search.set('q', params.q);
  if (params.page) search.set('page', String(params.page));
  if (params.limit) search.set('limit', String(params.limit));
  if (params.sort) search.set('sort', params.sort);

  const query = search.toString();
  return apiRequest<TaskListResponse>(`/api/tasks${query ? `?${query}` : ''}`);
}

export function getTask(id: string) {
  return apiRequest<TaskResponse>(`/api/tasks/${id}`);
}

export function createTask(input: TaskInput) {
  return apiRequest<TaskResponse>('/api/tasks', {
    method: 'POST',
    body: JSON.stringify(input),
  });
}

export function updateTask(id: string, input: Partial<TaskInput>) {
  return apiRequest<TaskResponse>(`/api/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteTask(id: string) {
  return apiRequest<void>(`/api/tasks/${id}`, {
    method: 'DELETE',
  });
}
