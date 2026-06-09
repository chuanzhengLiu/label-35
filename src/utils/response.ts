import { Request, Response, NextFunction, RequestHandler } from 'express';
import { StandardResponse } from '../interfaces/response';

// 统一构造成功响应
export function success<T>(res: Response, data: T, message: string, statusCode: number = 200) {
  const response: StandardResponse<T> = {
    code: statusCode,
    message,
    data,
  };
  res.status(statusCode).json(response);
}

// 异步路由处理函数包装器：自动捕获异常并交给全局 errorHandler 统一处理，
// 避免每个 controller 方法重复书写 try/catch + 构造错误响应。
export function asyncHandler(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
}
