import type { Request, Response } from 'express';
import { TaskModel } from '../models/Task.js';
import { AppError } from '../utils/AppError.js';
import type {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from '../validation/taskSchemas.js';

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseSort(sort: ListTasksQuery['sort']): Record<string, 1 | -1> {
  if (sort.startsWith('-')) {
    return { [sort.slice(1)]: -1 };
  }
  return { [sort]: 1 };
}

export async function listTasks(_req: Request, res: Response) {
  const query = res.locals.query as ListTasksQuery;
  const filter: Record<string, unknown> = {};

  if (query.status) {
    filter.status = query.status;
  }

  if (query.q) {
    const pattern = new RegExp(escapeRegex(query.q), 'i');
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const skip = (query.page - 1) * query.limit;
  const [tasks, total] = await Promise.all([
    TaskModel.find(filter).sort(parseSort(query.sort)).skip(skip).limit(query.limit),
    TaskModel.countDocuments(filter),
  ]);

  res.json({
    data: tasks,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / query.limit)),
    },
  });
}

export async function getTask(req: Request, res: Response) {
  const task = await TaskModel.findById(req.params.id);
  if (!task) {
    throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
  }
  res.json({ data: task });
}

export async function createTask(req: Request, res: Response) {
  const payload = req.body as CreateTaskInput;
  const task = await TaskModel.create(payload);
  res.status(201).json({ data: task });
}

export async function updateTask(req: Request, res: Response) {
  const payload = req.body as UpdateTaskInput;
  const task = await TaskModel.findByIdAndUpdate(req.params.id, payload, {
    returnDocument: 'after',
    runValidators: true,
  });

  if (!task) {
    throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
  }

  res.json({ data: task });
}

export async function deleteTask(req: Request, res: Response) {
  const task = await TaskModel.findByIdAndDelete(req.params.id);
  if (!task) {
    throw new AppError(404, 'TASK_NOT_FOUND', 'Task not found');
  }
  res.status(204).send();
}
