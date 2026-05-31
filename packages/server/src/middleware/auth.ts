import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { env } from '../config/env';
import { AppError } from '../utils/AppError';

export function authMiddleware(req: Request, _res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    next(new AppError(401, 'No token provided'));
    return;
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    next(new AppError(401, 'Invalid token'));
    return;
  }

  try {
    const decoded = jwt.verify(parts[1], env.jwt.secret) as {
      id: string;
      email: string;
      role: 'admin' | 'user';
    };

    req.user = {
      id: decoded.id,
      email: decoded.email,
      role: decoded.role,
    };

    next();
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      next(err);
    } else {
      next(new AppError(401, 'Invalid token'));
    }
  }
}
