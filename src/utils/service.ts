import { AppError } from '../middleware/error';

export function checkOwnership(entityUserId: number, currentUserId: number, message: string = 'Permission denied'): void {
  if (entityUserId !== currentUserId) {
    throw new AppError(message, 403);
  }
}

export function assertFound<T>(entity: T | null, message: string = 'Not found', statusCode: number = 404): T {
  if (!entity) {
    throw new AppError(message, statusCode);
  }
  return entity;
}
