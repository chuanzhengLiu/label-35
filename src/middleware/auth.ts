import { Request, Response, NextFunction } from 'express';
import { verifyToken } from '../utils/jwt';
import { StandardResponse } from '../interfaces/response';

export function authenticateToken(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    const response: StandardResponse<null> = {
      code: 401,
      message: 'Access token required',
      data: null,
    };
    return res.status(401).json(response);
  }

  const decoded = verifyToken(token);
  if (!decoded) {
    const response: StandardResponse<null> = {
      code: 401,
      message: 'Invalid or expired token',
      data: null,
    };
    return res.status(401).json(response);
  }

  // 将用户 ID 存储在请求对象中，供后续中间件和路由使用
  (req as any).userId = decoded.userId;
  next();
}
