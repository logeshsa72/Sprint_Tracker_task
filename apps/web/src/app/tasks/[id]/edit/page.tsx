import Link from 'next/link';
import { notFound } from 'next/navigation';
import Navbar from '@/components/Navbar';
import TaskForm from '@/components/TaskForm';
import { getSession } from '@/lib/auth';
import { createServerApiClient } from '@/lib/axios';
import { updateTaskAction } from '@/lib/actions';
import type { Task, UserSummary } from '@/lib/types';

export default async function EditTaskPage({ params }: { params: { id: string } }) {
  const client = createServerApiClient();
  const session = getSession();
  const isAdmin = session?.role === 'ADMIN';

  let task: Task;
  try {
    const { data } = await client.get<Task>(`/tasks/${params.id}`);
    task = data;
  } catch (err: unknown) {
    const status = (err as { response?: { status?: number } }).response?.status;
    if (status === 404) notFound();
    throw err;
  }

  // GET /users is admin-only. Members editing a task assigned to them can't call it,
  // so we only fetch the full roster for admins and lock the assignee field otherwise.
  let users: UserSummary[] = [];
  if (isAdmin) {
    const { data } = await client.get<UserSummary[]>('/users');
    users = data;
  } else if (task.assignee) {
    users = [task.assignee];
  }

  const boundAction = updateTaskAction.bind(null, task.id, task.projectId);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          href={`/projects/${task.projectId}`}
          className="font-mono text-[11px] text-ink-500 hover:text-signal-400"
        >
          ← Back to board
        </Link>
        <h1 className="mb-6 mt-1 font-display text-xl font-semibold text-ink-100">Edit task</h1>
        <TaskForm
          mode="edit"
          action={boundAction}
          users={users}
          initialValues={task}
          assigneeLocked={!isAdmin}
        />
      </main>
    </>
  );
}
