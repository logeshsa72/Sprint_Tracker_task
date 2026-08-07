import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';
import { COOKIE_NAME } from '@/lib/auth';
import { API_URL } from '@/lib/axios';

export async function POST(request: NextRequest) {
  const body = await request.json();

  try {
    const { data } = await axios.post(`${API_URL}/auth/login`, body);

    const response = NextResponse.json({ user: data.user });
    response.cookies.set(COOKIE_NAME, data.accessToken, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24, // 1 day, matches API's default JWT_EXPIRES_IN
    });
    return response;
  } catch (err: unknown) {
    const axiosErr = err as { response?: { status?: number; data?: { message?: string } } };
    const status = axiosErr.response?.status ?? 500;
    const message = axiosErr.response?.data?.message ?? 'Login failed';
    return NextResponse.json({ message }, { status });
  }
}
