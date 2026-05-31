/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi } from 'vitest';
import { ZodError, ZodIssue } from 'zod';
import { MulterError } from 'multer';
import { UniqueConstraintError, ValidationError, ForeignKeyConstraintError } from 'sequelize';
import jwt from 'jsonwebtoken';
import { errorHandler } from './errorHandler';
import { AppError } from '../utils/AppError';

function mockRes() {
  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as { status: ReturnType<typeof vi.fn>; json: ReturnType<typeof vi.fn> };
  return res;
}

describe('errorHandler', () => {
  it('handles AppError with custom status code', () => {
    const res = mockRes();
    errorHandler(new AppError(409, 'CPF already in use'), {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: 'CPF already in use' });
  });

  it('handles ZodError with field details', () => {
    const res = mockRes();
    const issues: ZodIssue[] = [
      { code: 'invalid_type', path: ['email'], message: 'Invalid email', expected: 'string', received: 'undefined' },
      { code: 'too_small', path: ['password'], message: 'Password must be at least 6 characters', minimum: 6, type: 'string', inclusive: true, exact: false },
    ];
    const err = new ZodError(issues);
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: 'Validation failed',
      details: [
        { field: 'email', message: 'Invalid email' },
        { field: 'password', message: 'Password must be at least 6 characters' },
      ],
    });
  });

  it('handles SyntaxError for malformed JSON', () => {
    const res = mockRes();
    const err = new SyntaxError('Unexpected token');
    (err as any).status = 400;
    (err as any).body = '{}';
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Invalid JSON' });
  });

  it('handles MulterError LIMIT_FILE_SIZE as 413', () => {
    const res = mockRes();
    const err = new MulterError('LIMIT_FILE_SIZE');
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(413);
    expect(res.json).toHaveBeenCalledWith({ error: 'File too large' });
  });

  it('handles MulterError other codes as 400', () => {
    const res = mockRes();
    const err = new MulterError('LIMIT_UNEXPECTED_FILE');
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it('handles UniqueConstraintError as 409', () => {
    const res = mockRes();
    const err = new UniqueConstraintError({
      message: 'email must be unique',
      errors: [{ path: 'email', message: 'email must be unique', type: 'unique violation', value: '' }] as any[],
      fields: { email: 'test@test.com' },
      parent: new Error('dup') as any,
    });
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith({ error: 'email already in use' });
  });

  it('handles ValidationError as 400', () => {
    const res = mockRes();
    const err = new ValidationError('Validation error', [
      { message: 'name cannot be null', type: 'notNull Violation', path: 'name', value: null } as any,
    ]);
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ error: expect.stringContaining('name cannot be null') }),
    );
  });

  it('handles ForeignKeyConstraintError as 400', () => {
    const res = mockRes();
    const err = new ForeignKeyConstraintError({
      message: 'FK constraint',
      fields: { userId: '123' },
      table: 'Transactions',
      parent: new Error('fk') as any,
      index: 'transactions_user_id_fkey' as any,
    });
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: 'Referenced record not found' });
  });

  it('handles TokenExpiredError as 401', () => {
    const res = mockRes();
    const err = new jwt.TokenExpiredError('jwt expired', new Date());
    errorHandler(err, {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: 'Token expired' });
  });

  it('handles unknown errors as 500', () => {
    const res = mockRes();
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    errorHandler(new Error('something went wrong'), {} as any, res as any, vi.fn());
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.json).toHaveBeenCalledWith({ error: 'Internal server error' });
    consoleSpy.mockRestore();
  });
});