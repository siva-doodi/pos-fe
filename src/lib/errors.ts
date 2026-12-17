import axios from 'axios';

export type ErrorCode =
  | 'NETWORK' | 'TIMEOUT' | 'UNAUTHORIZED' | 'FORBIDDEN' | 'NOT_FOUND' | 'CONFLICT'
  | 'VALIDATION' | 'RATE_LIMIT' | 'SERVER' | 'CANCELLED' | 'UNKNOWN';

export class AppError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  constructor(message: string, opts: { status?: number; code?: ErrorCode } = {}) {
    super(message);
    this.name = 'AppError';
    this.status = opts.status ?? 0;
    this.code = opts.code ?? 'UNKNOWN';
  }
}

const FRIENDLY: Record<ErrorCode, string> = {
  NETWORK: 'Cannot reach the server. Check your internet connection and try again.',
  TIMEOUT: 'The server took too long to respond. Please try again.',
  UNAUTHORIZED: 'Your session has expired. Please sign in again.',
  FORBIDDEN: 'You do not have permission to do this.',
  NOT_FOUND: 'We could not find what you were looking for.',
  CONFLICT: 'This action conflicts with the current state. Please refresh and try again.',
  VALIDATION: 'Some of the information is not valid.',
  RATE_LIMIT: 'Too many requests. Please wait a moment.',
  SERVER: 'Something went wrong on our side. Please try again shortly.',
  CANCELLED: 'The request was cancelled.',
  UNKNOWN: 'Something went wrong. Please try again.'
};

const codeFor = (status: number): ErrorCode => {
  if (status === 401) return 'UNAUTHORIZED';
  if (status === 403) return 'FORBIDDEN';
  if (status === 404) return 'NOT_FOUND';
  if (status === 409) return 'CONFLICT';
  if (status === 400 || status === 422) return 'VALIDATION';
  if (status === 429) return 'RATE_LIMIT';
  if (status >= 500) return 'SERVER';
  return 'UNKNOWN';
};

/** Turns anything thrown (axios error, network failure, plain Error, string) into an AppError. */
export function normalizeError(e: unknown): AppError {
  if (e instanceof AppError) return e;
  if (axios.isCancel(e)) return new AppError(FRIENDLY.CANCELLED, { code: 'CANCELLED' });
  if (axios.isAxiosError(e)) {
    if (!e.response) {
      const timedOut = e.code === 'ECONNABORTED' || e.code === 'ETIMEDOUT';
      return new AppError(FRIENDLY[timedOut ? 'TIMEOUT' : 'NETWORK'], { code: timedOut ? 'TIMEOUT' : 'NETWORK' });
    }
    const status = e.response.status;
    const code = codeFor(status);
    const body = e.response.data as { error?: unknown } | undefined;
    const serverMessage = typeof body?.error === 'string' ? body.error : undefined;
    // Never show raw 5xx text to users; 4xx messages from the API are meant for them.
    const message = status < 500 && serverMessage ? serverMessage : FRIENDLY[code];
    return new AppError(message, { status, code });
  }
  if (e instanceof Error) return new AppError(e.message || FRIENDLY.UNKNOWN);
  if (typeof e === 'string') return new AppError(e);
  return new AppError(FRIENDLY.UNKNOWN);
}

export const getErrorMessage = (e: unknown) => normalizeError(e).message;
