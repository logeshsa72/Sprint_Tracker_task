import Link from 'next/link';
import type { ProjectWithCounts } from '@/lib/types';

const RADIUS = 20;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function ReadinessGauge({ done, total }: { done: number; total: number }) {
  const ratio = total === 0 ? 0 : done / total;
  const offset = CIRCUMFERENCE * (1 - ratio);

  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      <svg viewBox="0 0 48 48" className="h-12 w-12 -rotate-90">
        <circle cx="24" cy="24" r={RADIUS} fill="none" stroke="#1E293B" strokeWidth="4" />
        <circle
          cx="24"
          cy="24"
          r={RADIUS}
          fill="none"
          stroke={ratio === 1 && total > 0 ? '#4ADE80' : '#F5A623'}
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono text-[10px] font-medium text-ink-300">
        {total === 0 ? '—' : `${Math.round(ratio * 100)}%`}
      </span>
    </div>
  );
}

export default function ProjectCard({ project }: { project: ProjectWithCounts }) {
  const { TODO, IN_PROGRESS, DONE } = project.taskCountByStatus;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group block rounded-xl border border-base-700 bg-base-800 p-4 shadow-panel transition hover:border-signal-500/50 hover:shadow-glow"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="truncate font-display text-[15px] font-semibold text-ink-100 group-hover:text-signal-400">
            {project.name}
          </h3>
          {project.description ? (
            <p className="mt-1 line-clamp-2 text-xs text-ink-400">{project.description}</p>
          ) : (
            <p className="mt-1 text-xs italic text-ink-500">No description</p>
          )}
        </div>
        <ReadinessGauge done={DONE} total={project.taskCount} />
      </div>

      <div className="mt-4 flex gap-2 border-t border-base-700 pt-3 font-mono text-[11px]">
        <span className="flex items-center gap-1.5 text-ink-400">
          <span className="h-1.5 w-1.5 rounded-full bg-ink-500" /> {TODO} todo
        </span>
        <span className="flex items-center gap-1.5 text-pulse-500">
          <span className="h-1.5 w-1.5 rounded-full bg-pulse-500" /> {IN_PROGRESS} active
        </span>
        <span className="flex items-center gap-1.5 text-ok-500">
          <span className="h-1.5 w-1.5 rounded-full bg-ok-500" /> {DONE} done
        </span>
      </div>
    </Link>
  );
}
