import Navbar from '@/components/Navbar';
import ProjectCard from '@/components/ProjectCard';
import NewProjectForm from '@/components/NewProjectForm';
import { getSession } from '@/lib/auth';
import { createServerApiClient } from '@/lib/axios';
import type { ProjectWithCounts } from '@/lib/types';

async function getProjectsWithCounts(): Promise<ProjectWithCounts[]> {
  const client = createServerApiClient();
  const { data: projects } = await client.get('/projects');

  // /projects returns the list; /projects/:id returns per-project task counts,
  // so we fan out to get the counts each card needs.
  const withCounts = await Promise.all(
    projects.map(async (project: { id: string }) => {
      const { data } = await client.get(`/projects/${project.id}`);
      return data as ProjectWithCounts;
    }),
  );

  return withCounts;
}

export default async function DashboardPage() {
  const session = getSession();
  const isAdmin = session?.role === 'ADMIN';
  const projects = await getProjectsWithCounts();

  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-widest text-ink-500">
              Board overview
            </p>
            <h1 className="font-display text-xl font-semibold text-ink-100">Projects</h1>
          </div>
          {isAdmin && <NewProjectForm />}
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-base-700 bg-base-900 px-6 py-14 text-center">
            <p className="font-display text-sm font-medium text-ink-300">No projects yet</p>
            <p className="mt-1 text-xs text-ink-500">
              {isAdmin ? 'Create the first project to start tracking sprint tasks.' : 'Check back once an admin creates a project.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>
    </>
  );
}
