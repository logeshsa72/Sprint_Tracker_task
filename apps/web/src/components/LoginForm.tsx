'use client';

import { useRouter } from 'next/navigation';
import { FormEvent, useState } from 'react';

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? 'Login failed');
        return;
      }

      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Could not reach the server. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(role: 'admin' | 'member') {
    if (role === 'admin') {
      setEmail('admin@sprint.dev');
      setPassword('Admin@123');
    } else {
      setEmail('member@sprint.dev');
      setPassword('Member@123');
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="w-full max-w-sm space-y-5 rounded-xl border border-base-700 bg-panel-grid p-6 shadow-panel"
    >
      <div>
        <label htmlFor="email" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-400">
          Email
        </label>
        <input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="w-full rounded-md border border-base-600 bg-base-850 px-3 py-2.5 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-500 focus:outline-none"
          placeholder="you@sprint.dev"
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-400">
          Password
        </label>
        <input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          className="w-full rounded-md border border-base-600 bg-base-850 px-3 py-2.5 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-500 focus:outline-none"
          placeholder="••••••••"
        />
      </div>

      {error && (
        <p className="rounded-md border border-danger-600/40 bg-danger-600/10 px-3 py-2 text-sm text-danger-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-signal-500 px-3 py-2.5 text-sm font-semibold text-base-950 transition hover:bg-signal-400 hover:shadow-glow disabled:opacity-50"
      >
        {loading ? 'Signing in…' : 'Sign in'}
      </button>

      <div className="rounded-md border border-base-700 bg-base-850 px-3 py-2.5">
        <p className="mb-1.5 text-[11px] font-medium uppercase tracking-wide text-ink-500">
          Seed credentials
        </p>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => fillDemo('admin')}
            className="flex-1 rounded border border-base-600 px-2 py-1.5 font-mono text-[11px] text-ink-300 transition hover:border-signal-500/60 hover:text-signal-400"
          >
            admin@sprint.dev
          </button>
          <button
            type="button"
            onClick={() => fillDemo('member')}
            className="flex-1 rounded border border-base-600 px-2 py-1.5 font-mono text-[11px] text-ink-300 transition hover:border-pulse-500/60 hover:text-pulse-500"
          >
            member@sprint.dev
          </button>
        </div>
      </div>
    </form>
  );
}
