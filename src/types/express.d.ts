// 通过 declaration merging 扩展 Express Request，提供类型化的 userId
// 由 authenticateToken 中间件填充；只在受认证保护的路由内使用
declare global {
  namespace Express {
    interface Request {
      userId: number;
    }
  }
}

export {};
