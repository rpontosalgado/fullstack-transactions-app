import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { EventEmitter } from 'events';
import { requestLogger } from './requestLogger';

interface MockReq {
  method: string;
  originalUrl: string;
  user?: { id: string; email: string; role: 'admin' | 'user' };
}

type MockJson = (body: unknown) => unknown;

interface MockRes extends EventEmitter {
  statusCode: number;
  json: MockJson;
}

function mockRes(): MockRes {
  const emitter = new EventEmitter() as MockRes;
  emitter.statusCode = 200;
  emitter.json = vi.fn((body: unknown) => body) as unknown as MockJson;
  return emitter;
}

function finish(res: MockRes, statusCode: number) {
  res.statusCode = statusCode;
  res.emit('finish');
}

function lines(spy: ReturnType<typeof vi.spyOn>): string[] {
  return spy.mock.calls.map((c: unknown[]) => c[0] as string);
}

describe('requestLogger', () => {
  let logSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
  });

  it('logs successful requests via console.log with method, path, status, duration', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/wallet' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    finish(res, 200);
    const headerLine = logSpy.mock.calls[0][0] as string;
    expect(headerLine).toContain('[GET]');
    expect(headerLine).toContain('/api/wallet');
    expect(headerLine).toContain('-> 200');
    expect(headerLine).toMatch(/\d+\.\dms/);
  });

  it('logs 4xx via console.warn and 5xx via console.error', () => {
    const req404: MockReq = { method: 'GET', originalUrl: '/missing' };
    const res404 = mockRes();
    requestLogger(req404 as never, res404 as never, vi.fn());
    finish(res404, 404);
    expect(warnSpy).toHaveBeenCalled();
    expect(warnSpy.mock.calls[0][0]).toContain('-> 404');

    const req500: MockReq = { method: 'POST', originalUrl: '/api/auth/login' };
    const res500 = mockRes();
    requestLogger(req500 as never, res500 as never, vi.fn());
    finish(res500, 500);
    expect(errorSpy).toHaveBeenCalled();
    expect(errorSpy.mock.calls[0][0]).toContain('-> 500');
  });

  it('includes user id and role when req.user is set', () => {
    const req: MockReq = {
      method: 'GET',
      originalUrl: '/api/transactions',
      user: { id: 'user-1', email: 'a@b.com', role: 'admin' },
    };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    finish(res, 200);
    const line = logSpy.mock.calls[0][0] as string;
    expect(line).toContain('user=user-1');
    expect(line).toContain('role=admin');
  });

  it('emits a blank log call at the end for visual separation', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/wallet' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    finish(res, 200);
    const last = logSpy.mock.calls[logSpy.mock.calls.length - 1][0] as string;
    expect(last).toBe('');
  });

  it('pretty-prints response body with 2-space indent on subsequent lines', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/transactions' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    res.json({ data: [{ id: 1 }, { id: 2 }], total: 2 });
    finish(res, 500);

    const ls = lines(errorSpy);
    expect(ls).toContain('  body:');
    expect(ls.some((l) => l === '    {')).toBe(true);
    expect(ls.some((l) => l.includes('"data"') && l.includes('['))).toBe(true);
    expect(ls.some((l) => l === '    }')).toBe(true);
  });

  it('logs response body for non-2xx responses', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/wallet' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    res.json({ error: 'Unauthorized' });
    finish(res, 401);
    const ls = lines(warnSpy);
    expect(ls).toContain('  body:');
    expect(ls.some((l) => l.includes('Unauthorized'))).toBe(true);
  });

  it('logs response body for 2xx in non-production (NODE_ENV=test)', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/wallet' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    res.json({ balance: 1234 });
    finish(res, 200);
    const ls = lines(logSpy);
    expect(ls).toContain('  body:');
    expect(ls.some((l) => l.includes('"balance": 1234'))).toBe(true);
  });

  it('never logs body for /api/auth/login even on errors', () => {
    const req: MockReq = { method: 'POST', originalUrl: '/api/auth/login' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    res.json({ error: 'Invalid credentials', token: 'SECRET' });
    finish(res, 401);
    const ls = lines(warnSpy);
    expect(ls.some((l) => l.includes('body:'))).toBe(false);
    expect(ls.some((l) => l.includes('SECRET'))).toBe(false);
  });

  it('never logs body for /api/auth/register even on errors', () => {
    const req: MockReq = { method: 'POST', originalUrl: '/api/auth/register' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    res.json({ user: { id: 'x' }, token: 'secret' });
    finish(res, 201);
    const ls = lines(logSpy);
    expect(ls.some((l) => l.includes('body:'))).toBe(false);
    expect(ls.some((l) => l.includes('secret'))).toBe(false);
  });

  it('truncates bodies longer than 1KB with a separate line', () => {
    const req: MockReq = { method: 'GET', originalUrl: '/api/transactions' };
    const res = mockRes();
    requestLogger(req as never, res as never, vi.fn());
    const big = 'x'.repeat(2000);
    res.json({ data: big });
    finish(res, 500);
    const ls = lines(errorSpy);
    const truncLine = ls.find((l) => l.includes('truncated'));
    expect(truncLine).toBeDefined();
    expect(truncLine).toMatch(/\[\s*truncated, \d+ bytes total\s*\]/);
    expect(ls.some((l) => l.includes('x'.repeat(2000)))).toBe(false);
  });
});

describe('requestLogger colors', () => {
  const ESC = '\x1b';
  const RESET = `${ESC}[0m`;
  const originalIsTTY = process.stdout.isTTY;
  const originalNoColor = process.env.NO_COLOR;

  function withTty<T>(value: boolean, fn: () => T): T {
    Object.defineProperty(process.stdout, 'isTTY', { value, configurable: true });
    return fn();
  }

  let logSpy: ReturnType<typeof vi.spyOn>;
  let warnSpy: ReturnType<typeof vi.spyOn>;
  let errorSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    logSpy = vi.spyOn(console, 'log').mockImplementation(() => {});
    warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    logSpy.mockRestore();
    warnSpy.mockRestore();
    errorSpy.mockRestore();
    Object.defineProperty(process.stdout, 'isTTY', { value: originalIsTTY, configurable: true });
    if (originalNoColor === undefined) delete process.env.NO_COLOR;
    else process.env.NO_COLOR = originalNoColor;
  });

  it('emits ANSI codes for method, status, user, role when isTTY and no NO_COLOR', () => {
    delete process.env.NO_COLOR;
    withTty(true, () => {
      const req: MockReq = {
        method: 'POST',
        originalUrl: '/api/transactions',
        user: { id: 'u1', email: 'a@b.com', role: 'admin' },
      };
      const res = mockRes();
      requestLogger(req as never, res as never, vi.fn());
      finish(res, 201);
      const header = logSpy.mock.calls[0][0] as string;
      expect(header).toContain(`${ESC}[1m[POST]${RESET}`);
      expect(header).toContain(`${ESC}[32m-> 201${RESET}`);
      expect(header).toContain(`${ESC}[2muser=u1${RESET}`);
      expect(header).toContain(`${ESC}[2mrole=admin${RESET}`);
    });
  });

  it('uses red for 5xx, yellow for 4xx, cyan for 3xx, green for 2xx', () => {
    delete process.env.NO_COLOR;
    withTty(true, () => {
      const make = (status: number, spy: ReturnType<typeof vi.spyOn>): string => {
        const before = spy.mock.calls.length;
        const req: MockReq = { method: 'GET', originalUrl: '/x' };
        const res = mockRes();
        requestLogger(req as never, res as never, vi.fn());
        finish(res, status);
        return spy.mock.calls[before][0] as string;
      };

      expect(make(200, logSpy)).toContain(`${ESC}[32m-> 200${RESET}`);
      expect(make(301, logSpy)).toContain(`${ESC}[36m-> 301${RESET}`);
      expect(make(404, warnSpy)).toContain(`${ESC}[33m-> 404${RESET}`);
      expect(make(500, errorSpy)).toContain(`${ESC}[31m-> 500${RESET}`);
    });
  });

  it('does not emit ANSI codes when NO_COLOR is set even if isTTY', () => {
    process.env.NO_COLOR = '1';
    withTty(true, () => {
      const req: MockReq = { method: 'GET', originalUrl: '/x' };
      const res = mockRes();
      requestLogger(req as never, res as never, vi.fn());
      finish(res, 200);
      const header = logSpy.mock.calls[0][0] as string;
      expect(header).not.toContain(ESC);
      expect(header).toContain('[GET]');
      expect(header).toContain('-> 200');
    });
  });

  it('does not emit ANSI codes when isTTY is false', () => {
    delete process.env.NO_COLOR;
    withTty(false, () => {
      const req: MockReq = { method: 'GET', originalUrl: '/x' };
      const res = mockRes();
      requestLogger(req as never, res as never, vi.fn());
      finish(res, 200);
      const header = logSpy.mock.calls[0][0] as string;
      expect(header).not.toContain(ESC);
    });
  });

  it('does not color the body content (data should remain plain)', () => {
    delete process.env.NO_COLOR;
    withTty(true, () => {
      const req: MockReq = { method: 'GET', originalUrl: '/x' };
      const res = mockRes();
      requestLogger(req as never, res as never, vi.fn());
      res.json({ error: 'boom' });
      finish(res, 500);
      const ls = lines(errorSpy);
      const bodyLines = ls.filter((l) => l.startsWith('    '));
      for (const bl of bodyLines) {
        expect(bl).not.toContain(ESC);
      }
    });
  });
});
