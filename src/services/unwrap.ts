import type { AxiosResponse } from 'axios';
/** API replies with { data: ... }. Services return only the inner value. */
export const unwrap = async <T>(request: Promise<AxiosResponse<{ data: T }>>): Promise<T> => (await request).data.data;
