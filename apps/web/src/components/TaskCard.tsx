import Link from 'next/link';
import type { Task } from '@/lib/types';

const PRIORITY_STYLES: Record<Task['priority'], string> = {
  LOW: 'bg-base-700 text-ink-400',
  MEDIUM: 'bg-signal-500/15 text-signal-400',
  HIGH: 'bg-danger-600/15 text-danger-500',
};

const PRIORITY_DOT: Record<Task['priority'], string> = {
  LOW: 'bg-ink-500',
  MEDIUM: 'bg-signal-500',
  HIGH: 'bg-danger-500',
};

function isOverdue(task: Task): boolean {
  if (!task.dueDate || task.status === 'DONE') return false;
  return new Date(task.dueDate).getTime() < Date.now();
}

function initials(name: string): string {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function TaskCard({ task }: { task: Task }) {
  const overdue = isOverdue(task);

  return (
    <Link
      href={`/tasks/${task.id}/edit`}
      className="group block rounded-lg border border-base-700 bg-base-850 p-3 transition hover:border-signal-500/50 hover:bg-base-800"
    >
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium leading-snug text-ink-100 group-hover:text-signal-400">
          {task.title}
        </h4>
        <span
          className={`flex shrink-0 items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${PRIORITY_STYLES[task.priority]}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${PRIORITY_DOT[task.priority]}`} />
          {task.priority}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between">
        {task.assignee ? (
          <span className="flex items-center gap-1.5 text-xs text-ink-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-base-700 font-mono text-[9px] font-medium text-ink-300">
              {initials(task.assignee.name)}
            </span>
            {task.assignee.name}
          </span>
        ) : (
          <span className="text-xs italic text-ink-500">Unassigned</span>
        )}

        {task.dueDate && (
          <span
            className={`font-mono text-[11px] ${overdue ? 'font-semibold text-danger-500' : 'text-ink-500'}`}
          >
            {overdue && '⚠ '}
            {new Date(task.dueDate).toLocaleDateString(undefined, {
              month: 'short',
              day: 'numeric',
            })}
          </span>
        )}
      </div>
    </Link>
  );
}
