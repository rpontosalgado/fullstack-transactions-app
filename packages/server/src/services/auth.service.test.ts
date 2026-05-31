/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { register, login } from './auth.service';
import { AppError } from '../utils/AppError';

vi.mock('../models/User', () => ({
  User: {
    findOne: vi.fn(),
    create: vi.fn(),
  },
}));

vi.mock('../config/env', () => ({
  env: {
    jwt: { secret: 'test-secret', expiresIn: '7d' },
  },
}));

import { User } from '../models/User';

const mockedFindOne = vi.mocked(User.findOne);

beforeEach(() => {
  vi.clearAllMocks();
});

describe('auth.service.register', () => {
  it('throws 409 when email already exists', async () => {
    mockedFindOne.mockResolvedValueOnce({ id: '1', email: 'a@b.com' } as any);

    const result = await register('Name', 'a@b.com', '12345678901', 'pass').catch((e: unknown) => e);
    expect(result).toBeInstanceOf(AppError);
    expect((result as AppError).statusCode).toBe(409);
    expect((result as AppError).message).toBe('Email already in use');
  });

  it('throws 409 when CPF already exists', async () => {
    mockedFindOne
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: '1', cpf: '12345678901' } as any);

    const result = await register('Name', 'new@email.com', '12345678901', 'pass').catch((e: unknown) => e);
    expect(result).toBeInstanceOf(AppError);
    expect((result as AppError).statusCode).toBe(409);
    expect((result as AppError).message).toBe('CPF already in use');
  });
});

describe('auth.service.login', () => {
  it('throws 401 when email not found', async () => {
    mockedFindOne.mockResolvedValueOnce(null);

    const result = await login('notfound@email.com', 'pass').catch((e: unknown) => e);
    expect(result).toBeInstanceOf(AppError);
    expect((result as AppError).statusCode).toBe(401);
    expect((result as AppError).message).toBe('Invalid credentials');
  });

  it('throws 401 when password is wrong', async () => {
    mockedFindOne.mockResolvedValueOnce({
      id: '1',
      email: 'a@b.com',
      password: '$2a$10$fakehashthatwontmatch',
      role: 'user',
    } as any);

    const result = await login('a@b.com', 'wrongpass').catch((e: unknown) => e);
    expect(result).toBeInstanceOf(AppError);
    expect((result as AppError).statusCode).toBe(401);
    expect((result as AppError).message).toBe('Invalid credentials');
  });
});