import { Request, Response, NextFunction } from 'express';

const MAX_BODY_LOG_BYTES = 1024;
const SENSITIVE_PATHS = ['/api/auth/login', '/api/auth/register'];
const IS_PROD = process.env.NODE_ENV === 'production';
const SLOW_THRESHOLD_MS = 500;
const WARN_DURATION_MS = 100;

const ANSI = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
} as const;

function colorsEnabled(): boolean {
  if (!process.stdout.isTTY) return false;
  if (process.env.NO_COLOR && process.env.NO_COLOR.length > 0) return false;
  return true;
}

function paint(text: string, code: string, enabled: boolean): string {
  return enabled ? `${code}${text}${ANSI.reset}` : text;
}

function statusColor(code: number): string {
  if (code >= 500) return ANSI.red;
  if (code >= 400) return ANSI.yellow;
  if (code >= 300) return ANSI.cyan;
  return ANSI.green;
}

function durationColor(ms: number): string {
  if (ms > SLOW_THRESHOLD_MS) return ANSI.red;
  if (ms > WARN_DURATION_MS) return ANSI.yellow;
  return '';
}

function shouldLogBody(req: Request, res: Response): boolean {
  if (SENSITIVE_PATHS.includes(req.originalUrl)) return false;
  if (res.statusCode >= 400) return true;
  if (!IS_PROD) return true;
  return false;
}

function formatBody(body: unknown): string[] {
  let json: string;
  try {
    json = JSON.stringify(body, null, 2);
  } catch {
    return ['[unserializable body]'];
  }
  if (json.length > MAX_BODY_LOG_BYTES) {
    const head = json.slice(0, MAX_BODY_LOG_BYTES);
    const lines = head.split('\n');
    lines.push(`... [truncated, ${json.length} bytes total]`);
    return lines;
  }
  return json.split('\n');
}

function pickLogger(status: number): (msg: string) => void {
  if (status >= 500) return console.error.bind(console);
  if (status >= 400) return console.warn.bind(console);
  return console.log.bind(console);
}

export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const start = process.hrtime.bigint();
  let capturedBody: unknown;

  const originalJson = res.json.bind(res);
  res.json = (body: unknown) => {
    capturedBody = body;
    return originalJson(body);
  };

  res.on('finish', () => {
    const durationMs = Number(process.hrtime.bigint() - start) / 1_000_000;
    const userId = req.user?.id;
    const role = req.user?.role;
    const useColors = colorsEnabled();

    const parts = [
      new Date().toISOString(),
      paint(`[${req.method}]`, ANSI.bold, useColors),
      req.originalUrl,
      paint(`-> ${res.statusCode}`, statusColor(res.statusCode), useColors),
      paint(`(${durationMs.toFixed(1)}ms)`, durationColor(durationMs), useColors),
    ];
    if (userId) parts.push(paint(`user=${userId}`, ANSI.dim, useColors));
    if (role) parts.push(paint(`role=${role}`, ANSI.dim, useColors));

    const log = pickLogger(res.statusCode);
    log(parts.join(' '));

    if (shouldLogBody(req, res) && capturedBody !== undefined) {
      const lines = formatBody(capturedBody);
      log('  body:');
      for (const line of lines) {
        log(`    ${line}`);
      }
    }

    log('');
  });

  next();
}
