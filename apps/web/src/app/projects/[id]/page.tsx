import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TaskCard from '@/components/TaskCard';
import { getSession } from '@/lib/auth';
import { createServerApiClient } from '@/lib/axios';
import type { ProjectWithCounts, Task, TaskStatus } from '@/lib/types';

const COLUMNS: { status: TaskStatus; label: string; dot: string }[] = [
  { status: 'TODO', label: 'To Do', dot: 'bg-ink-500' },
  { status: 'IN_PROGRESS', label: 'In Progress', dot: 'bg-pulse-500' },
  { status: 'DONE', label: 'Done', dot: 'bg-ok-500' },
];

async function getProjectAndTasks(id: string) {
  const client = createServerApiClient();

  try {
    const [{ data: project }, { data: tasks }] = await Promise.all([
      client.get<ProjectWithCounts>(`/projects/${id}`),
      client.get<Task[]>(`/projects/${id}/tasks`),
    ]);
    return { project, tasks };
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 404) return null;
    throw err;
  }
}

export default async function ProjectDetailPage({ params }: { params: { id: string } }) {
  const session = getSession();
  const isAdmin = session?.role === 'ADMIN';

  const result = await getProjectAndTasks(params.id);
  if (!result) notFound();

  const { project, tasks } = result;

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <Link href="/dashboard" className="font-mono text-[11px] text-ink-500 hover:text-signal-400">
              ← All projects
            </Link>
            <h1 className="mt-1 font-display text-xl font-semibold text-ink-100">{project.name}</h1>
            {project.description && (
              <p className="mt-1 max-w-xl text-sm text-ink-400">{project.description}</p>
            )}
          </div>
          {isAdmin && (
            <Link
              href={`/projects/${project.id}/tasks/new`}
              className="shrink-0 rounded-md bg-signal-500 px-4 py-2 text-sm font-semibold text-base-950 transition hover:bg-signal-400 hover:shadow-glow"
            >
              + Add Task
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {COLUMNS.map((column) => {
            const columnTasks = tasks.filter((task) => task.status === column.status);
            return (
              <div key={column.status} className="rounded-xl border border-base-700 bg-base-900 p-3">
                <h2 className="mb-3 flex items-center justify-between px-1 text-xs font-semibold uppercase tracking-wide text-ink-400">
                  <span className="flex items-center gap-2">
                    <span className={`h-1.5 w-1.5 rounded-full ${column.dot}`} />
                    {column.label}
                  </span>
                  <span className="rounded-full bg-base-800 px-2 py-0.5 font-mono text-[10px] text-ink-400">
                    {columnTasks.length}
                  </span>
                </h2>
                <div className="space-y-2">
                  {columnTasks.map((task) => (
                    <TaskCard key={task.id} task={task} />
                  ))}
                  {columnTasks.length === 0 && (
                    <p className="rounded-lg border border-dashed border-base-700 px-3 py-6 text-center text-xs text-ink-500">
                      No tasks
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </>
  );
}
