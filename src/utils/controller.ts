import { Request, Response, NextFunction } from 'express';
import { StandardResponse } from '../interfaces/response';

type HandlerFunction = (req: Request, res: Response, next: NextFunction) => Promise<any>;

export function asyncHandler(handler: HandlerFunction) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}

export function successResponse<T>(
  res: Response,
  data: T,
  message: string = 'Success',
  statusCode: number = 200
): void {
  const response: StandardResponse<T> = {
    code: statusCode,
    message,
    data,
  };
  res.status(statusCode).json(response);
}
