import LoginForm from '@/components/LoginForm';

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-base-950 px-4">
      <div className="pointer-events-none absolute inset-0 bg-panel-grid opacity-40" />
      <div className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-signal-500/10 blur-[120px]" />

      <div className="relative flex w-full max-w-sm flex-col items-center">
        <div className="mb-8 flex flex-col items-center text-center">
          <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-lg bg-signal-500 text-lg font-bold text-base-950 shadow-glow">
            S
          </span>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink-100">
            Sprint<span className="text-signal-500">Track</span>
          </h1>
          <p className="mt-1.5 font-mono text-xs text-ink-500">MISSION CONTROL FOR YOUR SPRINT</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
