import { Router } from 'express';
import {
  createTask,
  deleteTask,
  getTask,
  listTasks,
  updateTask,
} from '../controllers/tasks.js';
import { validate } from '../middleware/validate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  createTaskSchema,
  listTasksQuerySchema,
  taskIdParamsSchema,
  updateTaskSchema,
} from '../validation/taskSchemas.js';

export const tasksRouter = Router();

tasksRouter.get('/', validate(listTasksQuerySchema, 'query'), asyncHandler(listTasks));
tasksRouter.post('/', validate(createTaskSchema, 'body'), asyncHandler(createTask));
tasksRouter.get('/:id', validate(taskIdParamsSchema, 'params'), asyncHandler(getTask));
tasksRouter.patch(
  '/:id',
  validate(taskIdParamsSchema, 'params'),
  validate(updateTaskSchema, 'body'),
  asyncHandler(updateTask),
);
tasksRouter.delete(
  '/:id',
  validate(taskIdParamsSchema, 'params'),
  asyncHandler(deleteTask),
);
