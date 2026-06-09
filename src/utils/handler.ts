import { Request, Response, NextFunction } from 'express';
import { StandardResponse } from '../interfaces/response';
import { AppError } from '../middleware/error';

export function requireUserId(req: Request): number {
  if (req.userId === undefined) {
    throw new AppError('Authentication required', 401);
  }
  return req.userId;
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function success<T>(res: Response, data: T, message: string = 'Success', statusCode: number = 200): Response {
  const response: StandardResponse<T> = {
    code: statusCode,
    message,
    data,
  };
  return res.status(statusCode).json(response);
}

export function created<T>(res: Response, data: T, message: string = 'Created successfully'): Response {
  return success(res, data, message, 201);
}
