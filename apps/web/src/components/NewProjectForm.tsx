'use client';

import { useEffect, useRef, useState } from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { createProjectAction } from '@/lib/actions';
import { initialActionResult } from '@/lib/action-state';

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-signal-500 px-3 py-2 text-sm font-semibold text-base-950 transition hover:bg-signal-400 disabled:opacity-50"
    >
      {pending ? 'Creating…' : 'Create project'}
    </button>
  );
}

export default function NewProjectForm() {
  const [open, setOpen] = useState(false);
  const [state, formAction] = useFormState(createProjectAction, initialActionResult);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) {
      formRef.current?.reset();
      setOpen(false);
    }
  }, [state.success]);

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="rounded-md bg-signal-500 px-4 py-2 text-sm font-semibold text-base-950 transition hover:bg-signal-400 hover:shadow-glow"
      >
        + New Project
      </button>
    );
  }

  return (
    <form
      ref={formRef}
      action={formAction}
      className="mb-6 space-y-3 rounded-xl border border-base-700 bg-base-800 p-4 shadow-panel"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-display text-sm font-semibold text-ink-100">New project</h3>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-ink-500 hover:text-ink-300"
        >
          Cancel
        </button>
      </div>

      <div>
        <input
          name="name"
          required
          maxLength={120}
          placeholder="Project name"
          className="w-full rounded-md border border-base-600 bg-base-850 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-500 focus:outline-none"
        />
        {state.fieldErrors?.name && (
          <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.name}</p>
        )}
      </div>

      <div>
        <textarea
          name="description"
          maxLength={500}
          placeholder="Description (optional)"
          rows={2}
          className="w-full rounded-md border border-base-600 bg-base-850 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-500 focus:outline-none"
        />
        {state.fieldErrors?.description && (
          <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.description}</p>
        )}
      </div>

      {state.errors && state.errors.length > 0 && !state.success && (
        <ul className="rounded-md border border-danger-600/40 bg-danger-600/10 px-3 py-2 text-xs text-danger-500">
          {state.errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <SubmitButton />
    </form>
  );
}