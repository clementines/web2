import type { NextFunction, Request, Response } from 'express';
import type { ZodType } from 'zod';
import { AppError } from '../utils/AppError.js';

type RequestPart = 'body' | 'params' | 'query';

export function validate(schema: ZodType, part: RequestPart) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      next(
        new AppError(
          400,
          'VALIDATION_ERROR',
          'Request validation failed',
          result.error.issues,
        ),
      );
      return;
    }

    if (part === 'query') {
      res.locals.query = result.data;
    } else {
      req[part] = result.data as never;
    }
    next();
  };
}
