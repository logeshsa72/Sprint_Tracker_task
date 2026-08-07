import Link from 'next/link';
import Navbar from '@/components/Navbar';
import TaskForm from '@/components/TaskForm';
import { createServerApiClient } from '@/lib/axios';
import { createTaskAction } from '@/lib/actions';
import type { UserSummary } from '@/lib/types';

// This page is a Server Component only so it can load the assignee list (admin-only
// GET /users) before render; the interactive form itself is the Client Component
// (TaskForm), which is where all user input and event handling happens.
export default async function NewTaskPage({ params }: { params: { id: string } }) {
  const client = createServerApiClient();
  const { data: users } = await client.get<UserSummary[]>('/users');

  const boundAction = createTaskAction.bind(null, params.id);

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
        <Link
          href={`/projects/${params.id}`}
          className="font-mono text-[11px] text-ink-500 hover:text-signal-400"
        >
          ← Back to board
        </Link>
        <h1 className="mb-6 mt-1 font-display text-xl font-semibold text-ink-100">New task</h1>
        <TaskForm mode="create" action={boundAction} users={users} />
      </main>
    </>
  );
}
