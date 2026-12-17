import axios, { type AxiosError, type AxiosInstance, type InternalAxiosRequestConfig } from 'axios';
import { AppError, normalizeError } from '@/lib/errors';

interface Options {
  baseURL: string;
  getToken?: () => string | undefined | null;
  onUnauthorized?: (e: AppError) => void;
  timeout?: number;
}
type RetryConfig = InternalAxiosRequestConfig & { __retry?: number };
const MAX_RETRIES = 2;
const AUTH_PATHS = ['/auth/login', '/auth/register'];
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * One place for all HTTP behaviour:
 *  - attaches the JWT
 *  - converts every failure into an AppError (network, timeout, 4xx, 5xx, cancelled)
 *  - retries idempotent GETs on network/timeout/502-504 with backoff
 *  - reports 401s (except on login/register) so the app can sign the user out
 */
export function createHttpClient(o: Options): AxiosInstance {
  const http = axios.create({
    baseURL: o.baseURL,
    timeout: o.timeout ?? 15000,
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' }
  });

  http.interceptors.request.use((cfg) => {
    const token = o.getToken?.();
    if (token) cfg.headers.set('Authorization', `Bearer ${token}`);
    return cfg;
  });

  http.interceptors.response.use(
    (res) => res,
    async (error: unknown) => {
      const appError = normalizeError(error);
      const cfg = (error as AxiosError).config as RetryConfig | undefined;
      const isGet = (cfg?.method ?? 'get').toLowerCase() === 'get';
      const retryable = appError.code === 'NETWORK' || appError.code === 'TIMEOUT' || appError.status === 502 || appError.status === 503 || appError.status === 504;
      if (cfg && isGet && retryable && (cfg.__retry ?? 0) < MAX_RETRIES) {
        cfg.__retry = (cfg.__retry ?? 0) + 1;
        await sleep(300 * 2 ** cfg.__retry);
        return http.request(cfg);
      }
      if (appError.code === 'UNAUTHORIZED' && !AUTH_PATHS.some((p) => cfg?.url?.includes(p))) o.onUnauthorized?.(appError);
      return Promise.reject(appError);
    }
  );
  return http;
}
