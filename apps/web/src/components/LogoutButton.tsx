'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function LogoutButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleLogout() {
    setLoading(true);
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <button
      onClick={handleLogout}
      disabled={loading}
      className="rounded-md border border-base-600 px-3 py-1.5 text-xs font-medium tracking-wide text-ink-300 transition hover:border-signal-500/60 hover:text-signal-400 disabled:opacity-50"
    >
      {loading ? 'SIGNING OUT…' : 'SIGN OUT'}
    </button>
  );
}
