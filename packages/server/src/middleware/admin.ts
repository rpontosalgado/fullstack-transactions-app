import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';

export function adminMiddleware(req: Request, _res: Response, next: NextFunction) {
  if (req.user?.role !== 'admin') {
    next(new AppError(403, 'Admin access required'));
    return;
  }
  next();
}
