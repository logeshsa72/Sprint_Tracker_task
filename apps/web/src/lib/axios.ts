import axios from 'axios';
import { cookies } from 'next/headers';
import { COOKIE_NAME } from './auth';

const API_URL = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

/**
 * Server-only Axios instance. The JWT lives in an httpOnly cookie, so it can only be
 * read here (Server Components, Server Actions, Route Handlers) via next/headers.
 * A request interceptor attaches it as `Authorization: Bearer <token>` on every call.
 */
export function createServerApiClient() {
  const client = axios.create({ baseURL: API_URL });

  client.interceptors.request.use((config) => {
    const token = cookies().get(COOKIE_NAME)?.value;
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return client;
}

export { API_URL };
