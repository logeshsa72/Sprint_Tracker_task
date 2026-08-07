import Link from 'next/link';
import { getSession } from '@/lib/auth';
import LogoutButton from './LogoutButton';

export default function Navbar() {
  const session = getSession();

  return (
    <header className="border-b border-base-700 bg-base-900/80 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/dashboard" className="group flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-signal-500 text-[13px] font-bold text-base-950 transition group-hover:shadow-glow">
            S
          </span>
          <span className="font-display text-[15px] font-semibold tracking-tight text-ink-100">
            Sprint<span className="text-signal-500">Track</span>
          </span>
        </Link>

        {session && (
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-2 rounded-md border border-base-700 bg-base-800 px-2.5 py-1 sm:flex">
              <span className="h-1.5 w-1.5 rounded-full bg-pulse-500" />
              <span className="font-mono text-[11px] text-ink-400">{session.email}</span>
              <span className="rounded bg-signal-500/15 px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wide text-signal-400">
                {session.role}
              </span>
            </div>
            <LogoutButton />
          </div>
        )}
      </div>
    </header>
  );
}
