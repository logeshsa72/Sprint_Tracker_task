import { cookies } from 'next/headers';

export const COOKIE_NAME = process.env.JWT_COOKIE_NAME || 'sprint_tracker_token';

export interface SessionPayload {
  sub: string;
  email: string;
  role: 'ADMIN' | 'MEMBER';
  exp: number;
}

export function decodeJwt(token: string): SessionPayload | null {
  try {
    const payloadBase64 = token.split('.')[1];
    const json = Buffer.from(payloadBase64, 'base64').toString('utf-8');
    return JSON.parse(json) as SessionPayload;
  } catch {
    return null;
  }
}

/** Server Components / Server Actions / Route Handlers only (uses next/headers). */
export function getSession(): SessionPayload | null {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;

  const payload = decodeJwt(token);
  if (!payload) return null;
  if (payload.exp * 1000 < Date.now()) return null;

  return payload;
}
