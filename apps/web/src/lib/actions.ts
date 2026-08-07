'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { createServerApiClient } from './axios';
import type { Priority, TaskStatus } from './types';
import type { ActionResult } from './action-state';

const TASK_FIELDS = ['title', 'description', 'priority', 'status', 'assigneeId', 'dueDate'];
const PROJECT_FIELDS = ['name', 'description'];

function mapFieldErrors(errors: string[], fields: string[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const message of errors) {
    const field = fields.find((f) => message.toLowerCase().startsWith(f.toLowerCase()));
    if (field && !map[field]) map[field] = message;
  }
  return map;
}

function extractErrors(err: unknown): string[] {
  const axiosErr = err as { response?: { data?: { errors?: string[]; message?: string } } };
  const data = axiosErr.response?.data;
  if (data?.errors && data.errors.length > 0) return data.errors;
  if (data?.message) return [data.message];
  return ['Something went wrong. Please try again.'];
}

export async function createProjectAction(
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const client = createServerApiClient();
  const name = (formData.get('name') as string) ?? '';
  const description = (formData.get('description') as string) || undefined;

  try {
    await client.post('/projects', { name, description });
  } catch (err) {
    const errors = extractErrors(err);
    return { success: false, errors, fieldErrors: mapFieldErrors(errors, PROJECT_FIELDS) };
  }

  revalidatePath('/dashboard');
  return { success: true };
}

function buildTaskPayload(formData: FormData) {
  const dueDateRaw = formData.get('dueDate') as string;
  const assigneeIdRaw = formData.get('assigneeId') as string;

  return {
    title: formData.get('title') as string,
    description: (formData.get('description') as string) || undefined,
    status: formData.get('status') as TaskStatus,
    priority: formData.get('priority') as Priority,
    assigneeId: assigneeIdRaw || undefined,
    dueDate: dueDateRaw ? new Date(dueDateRaw).toISOString() : undefined,
  };
}

export async function createTaskAction(
  projectId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const client = createServerApiClient();
  const payload = buildTaskPayload(formData);

  try {
    await client.post(`/projects/${projectId}/tasks`, payload);
  } catch (err) {
    const errors = extractErrors(err);
    return { success: false, errors, fieldErrors: mapFieldErrors(errors, TASK_FIELDS) };
  }

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function updateTaskAction(
  taskId: string,
  projectId: string,
  _prevState: ActionResult,
  formData: FormData,
): Promise<ActionResult> {
  const client = createServerApiClient();
  const payload = buildTaskPayload(formData);

  try {
    await client.patch(`/tasks/${taskId}`, payload);
  } catch (err) {
    const errors = extractErrors(err);
    return { success: false, errors, fieldErrors: mapFieldErrors(errors, TASK_FIELDS) };
  }

  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function deleteTaskAction(taskId: string, projectId: string): Promise<void> {
  const client = createServerApiClient();
  await client.delete(`/tasks/${taskId}`);
  revalidatePath(`/projects/${projectId}`);
}