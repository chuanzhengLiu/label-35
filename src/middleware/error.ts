import { Request, Response, NextFunction, ErrorRequestHandler } from 'express';
import { StandardResponse } from '../interfaces/response';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode: number) {
    super(message);
    this.statusCode = statusCode;
  }
}

// 资源存在性校验：若资源为 null/undefined 则抛出 404
export function assertFound<T>(resource: T | null | undefined, message: string = 'Resource not found'): asserts resource is T {
  if (!resource) {
    throw new AppError(message, 404);
  }
}

// 所有权校验：若实际所有者与当前用户不一致则抛出 403
export function assertOwnership(ownerId: number, userId: number, message: string = 'Permission denied'): void {
  if (ownerId !== userId) {
    throw new AppError(message, 403);
  }
}

export const errorHandler: ErrorRequestHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  const response: StandardResponse<null> = {
    code: statusCode,
    message,
    data: null,
  };

  // 只在非 404 错误时打印错误信息，减少日志冗余
  if (statusCode !== 404) {
    console.error('Error:', err);
  }
  res.status(statusCode).json(response);
};

export const notFoundHandler = (req: Request, res: Response, next: NextFunction) => {
  const error = new AppError('Route not found', 404);
  next(error);
};
