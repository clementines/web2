import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  app = createApp(loadEnv());
});

describe('GET /health', () => {
  it('reports a connected database', async () => {
    const response = await request(app).get('/health');
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: 'ok', db: 'connected' });
  });
});

describe('tasks API', () => {
  it('creates, lists, reads, updates, and deletes a task', async () => {
    const created = await request(app).post('/api/tasks').send({
      title: 'Write scaffold tests',
      description: 'Cover the CRUD path',
    });

    expect(created.status).toBe(201);
    expect(created.body.data.title).toBe('Write scaffold tests');
    expect(created.body.data.status).toBe('todo');
    const id = created.body.data._id as string;

    const listed = await request(app).get('/api/tasks');
    expect(listed.status).toBe(200);
    expect(listed.body.data).toHaveLength(1);
    expect(listed.body.meta.total).toBe(1);

    const fetched = await request(app).get(`/api/tasks/${id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.data._id).toBe(id);

    const updated = await request(app).patch(`/api/tasks/${id}`).send({
      status: 'done',
    });
    expect(updated.status).toBe(200);
    expect(updated.body.data.status).toBe('done');

    const deleted = await request(app).delete(`/api/tasks/${id}`);
    expect(deleted.status).toBe(204);

    const missing = await request(app).get(`/api/tasks/${id}`);
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('TASK_NOT_FOUND');
  });

  it('filters by status and search query', async () => {
    await request(app).post('/api/tasks').send({ title: 'Alpha plan', status: 'todo' });
    await request(app)
      .post('/api/tasks')
      .send({ title: 'Beta review', status: 'in_progress' });

    const filtered = await request(app)
      .get('/api/tasks')
      .query({ status: 'in_progress' });
    expect(filtered.body.data).toHaveLength(1);
    expect(filtered.body.data[0].title).toBe('Beta review');

    const searched = await request(app).get('/api/tasks').query({ q: 'alpha' });
    expect(searched.body.data).toHaveLength(1);
    expect(searched.body.data[0].title).toBe('Alpha plan');
  });

  it('rejects invalid payloads and ids', async () => {
    const invalidCreate = await request(app).post('/api/tasks').send({ title: '' });
    expect(invalidCreate.status).toBe(400);
    expect(invalidCreate.body.error.code).toBe('VALIDATION_ERROR');

    const invalidId = await request(app).get('/api/tasks/not-an-id');
    expect(invalidId.status).toBe(400);
    expect(invalidId.body.error.code).toBe('VALIDATION_ERROR');

    const missing = await request(app).get('/api/tasks/64b0f0c2f1a2b3c4d5e6f7a8');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('TASK_NOT_FOUND');
  });
});
