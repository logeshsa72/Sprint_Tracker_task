'use client';

import { useFormState, useFormStatus } from 'react-dom';
import type { ActionResult } from '@/lib/action-state';
import type { Priority, Task, TaskStatus, UserSummary } from '@/lib/types';

interface TaskFormProps {
  mode: 'create' | 'edit';
  action: (prevState: ActionResult, formData: FormData) => Promise<ActionResult>;
  users: UserSummary[];
  initialValues?: Partial<Task>;
  /** Members can only update tasks they're assigned to, and can't reassign them. */
  assigneeLocked?: boolean;
}

const STATUS_OPTIONS: TaskStatus[] = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITY_OPTIONS: Priority[] = ['LOW', 'MEDIUM', 'HIGH'];

const fieldClass =
  'w-full rounded-md border border-base-600 bg-base-850 px-3 py-2 text-sm text-ink-100 placeholder:text-ink-500 focus:border-signal-500 focus:outline-none disabled:bg-base-900 disabled:text-ink-500';
const labelClass = 'mb-1.5 block text-xs font-medium uppercase tracking-wide text-ink-400';

function toDateInputValue(value?: string | null): string {
  if (!value) return '';
  return new Date(value).toISOString().slice(0, 10);
}

function SubmitButton({ mode }: { mode: 'create' | 'edit' }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-md bg-signal-500 px-5 py-2.5 text-sm font-semibold text-base-950 transition hover:bg-signal-400 hover:shadow-glow disabled:opacity-50"
    >
      {pending ? 'Saving…' : mode === 'create' ? 'Create task' : 'Save changes'}
    </button>
  );
}

export default function TaskForm({
  mode,
  action,
  users,
  initialValues,
  assigneeLocked = false,
}: TaskFormProps) {
  const [state, formAction] = useFormState(action, { success: false } as ActionResult);

  return (
    <form
      action={formAction}
      className="max-w-xl space-y-5 rounded-xl border border-base-700 bg-base-800 p-6 shadow-panel"
    >
      <div>
        <label className={labelClass}>Title</label>
        <input
          name="title"
          required
          maxLength={150}
          defaultValue={initialValues?.title ?? ''}
          placeholder="e.g. Wire up the deploy pipeline"
          className={fieldClass}
        />
        {state.fieldErrors?.title && (
          <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.title}</p>
        )}
      </div>

      <div>
        <label className={labelClass}>Description</label>
        <textarea
          name="description"
          rows={3}
          maxLength={500}
          defaultValue={initialValues?.description ?? ''}
          placeholder="Optional details…"
          className={fieldClass}
        />
        {state.fieldErrors?.description && (
          <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.description}</p>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Priority</label>
          <select
            name="priority"
            defaultValue={initialValues?.priority ?? 'MEDIUM'}
            className={fieldClass}
          >
            {PRIORITY_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {state.fieldErrors?.priority && (
            <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.priority}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Status</label>
          <select
            name="status"
            defaultValue={initialValues?.status ?? 'TODO'}
            className={fieldClass}
          >
            {STATUS_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option.replace('_', ' ')}
              </option>
            ))}
          </select>
          {state.fieldErrors?.status && (
            <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.status}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={labelClass}>Assignee</label>
          <select
            name="assigneeId"
            defaultValue={initialValues?.assigneeId ?? ''}
            disabled={assigneeLocked}
            className={fieldClass}
          >
            <option value="">Unassigned</option>
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.name}
              </option>
            ))}
          </select>
          {assigneeLocked && (
            <p className="mt-1 text-[11px] text-ink-500">Only an admin can reassign tasks.</p>
          )}
          {assigneeLocked && (
            <input type="hidden" name="assigneeId" value={initialValues?.assigneeId ?? ''} />
          )}
          {state.fieldErrors?.assigneeId && (
            <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.assigneeId}</p>
          )}
        </div>

        <div>
          <label className={labelClass}>Due date</label>
          <input
            type="date"
            name="dueDate"
            defaultValue={toDateInputValue(initialValues?.dueDate)}
            className={fieldClass}
          />
          {state.fieldErrors?.dueDate && (
            <p className="mt-1 text-xs text-danger-500">{state.fieldErrors.dueDate}</p>
          )}
        </div>
      </div>

      {state.errors && state.errors.length > 0 && !state.success && (
        <ul className="rounded-md border border-danger-600/40 bg-danger-600/10 px-3 py-2 text-xs text-danger-500">
          {state.errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      <SubmitButton mode={mode} />
    </form>
  );
}