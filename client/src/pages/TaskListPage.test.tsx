import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TaskListPage } from './TaskListPage';

vi.mock('../api/tasks', () => ({
  listTasks: vi.fn().mockResolvedValue({
    data: [],
    meta: { page: 1, limit: 10, total: 0, totalPages: 1 },
  }),
}));

describe('TaskListPage', () => {
  it('shows the empty state when there are no tasks', async () => {
    render(
      <MemoryRouter>
        <TaskListPage />
      </MemoryRouter>,
    );

    expect(await screen.findByText('No tasks yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Create a task' })).toBeInTheDocument();
  });
});
