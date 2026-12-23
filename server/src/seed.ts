import { loadEnv } from './config/env.js';
import { connectDb, disconnectDb } from './db/connect.js';
import { TaskModel } from './models/Task.js';

const sampleTasks = [
  {
    title: 'Set up the MERN workspace',
    description:
      'Install dependencies, start MongoDB, and confirm the API health check.',
    status: 'done' as const,
  },
  {
    title: 'Create the first task',
    description: 'Use the SPA form to add a task and confirm it appears in the list.',
    status: 'in_progress' as const,
  },
  {
    title: 'Review open work',
    description: 'Filter by status and search by title before editing or deleting.',
    status: 'todo' as const,
  },
];

async function seed() {
  const env = loadEnv();
  if (env.NODE_ENV === 'production' && process.env.FORCE_SEED !== 'true') {
    throw new Error('Refusing to seed in production without FORCE_SEED=true');
  }

  await connectDb(env.MONGODB_URI);
  await TaskModel.deleteMany({});
  await TaskModel.insertMany(sampleTasks);
  console.log(`Seeded ${sampleTasks.length} tasks`);
  await disconnectDb();
}

seed().catch((error: unknown) => {
  console.error('Seed failed', error);
  process.exit(1);
});
