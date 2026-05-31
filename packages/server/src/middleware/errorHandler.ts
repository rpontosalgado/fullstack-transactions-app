import { Request, Response } from 'express';
import { ZodError } from 'zod';
import { MulterError } from 'multer';
import { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } from 'sequelize';
import jwt from 'jsonwebtoken';
import { AppError } from '../utils/AppError';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function errorHandler(err: Error, req: Request, res: Response, _next: unknown) {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({ error: err.message });
    return;
  }

  if (err instanceof ZodError) {
    const details = err.errors.map((e) => ({
      field: e.path.join('.'),
      message: e.message,
    }));
    res.status(400).json({ error: 'Validation failed', details });
    return;
  }

  if (err instanceof SyntaxError && 'status' in err && (err as { status?: number }).status === 400 && 'body' in err) {
    res.status(400).json({ error: 'Invalid JSON' });
    return;
  }

  if (err instanceof MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      res.status(413).json({ error: 'File too large' });
      return;
    }
    res.status(400).json({ error: err.message || 'File upload error' });
    return;
  }

  if (err instanceof UniqueConstraintError) {
    const field = err.errors[0]?.path || 'field';
    res.status(409).json({ error: `${field} already in use` });
    return;
  }

  if (err instanceof ValidationError) {
    const message = err.errors.map((e) => e.message).join(', ');
    res.status(400).json({ error: message });
    return;
  }

  if (err instanceof ForeignKeyConstraintError) {
    res.status(400).json({ error: 'Referenced record not found' });
    return;
  }

  if (err instanceof jwt.TokenExpiredError) {
    res.status(401).json({ error: 'Token expired' });
    return;
  }

  console.error('Unexpected error:', err);
  res.status(500).json({ error: 'Internal server error' });
}