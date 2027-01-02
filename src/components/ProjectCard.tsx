import { useState } from 'react';
import { ArrowUpRight, Code2, Maximize2 } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectCardProps {
  project: ProjectItem;
  onPreview: (project: ProjectItem) => void;
}

export function ProjectCard({ project, onPreview }: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false);

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white transition-[border-color,transform,box-shadow] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-[0_14px_36px_rgba(15,23,42,0.07)]">
      <button
        type="button"
        onClick={() => onPreview(project)}
        className="relative block aspect-[16/10] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-blue-600"
        aria-label={`Pratinjau screenshot ${project.title}`}
      >
        {!imageFailed ? (
          <img
            src={project.image}
            alt={`Tangkapan layar ${project.title}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover object-top transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center bg-zinc-100 px-6 text-center">
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {project.index}
            </span>
            <span className="mt-1 text-base font-semibold text-zinc-700">
              {project.title}
            </span>
          </div>
        )}

        <span className="pointer-events-none absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-md border border-zinc-900/10 bg-white/95 px-2.5 py-1 text-xs font-medium text-zinc-800 opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100">
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          Preview
        </span>
      </button>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-zinc-500">
          <span className="font-mono font-medium text-zinc-400 tabular-nums">
            {project.index}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-blue-600">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{project.stack.join(', ')}</span>
        </div>

        <h3 className="mt-2.5 font-display text-xl font-semibold tracking-tight text-zinc-900">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-150 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              {project.title}
            </a>
          ) : (
            project.title
          )}
        </h3>

        <p className="mt-2 line-clamp-2 min-h-[46px] text-sm leading-relaxed text-zinc-600">
          {project.description}
        </p>

        <div className="mt-5 flex items-center justify-between gap-4 border-t border-zinc-100 pt-4 text-[13px] font-medium">
          {project.liveUrl ? (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-zinc-900 transition-colors duration-150 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Lihat project</span>
              <ArrowUpRight
                className="h-4 w-4 text-blue-600 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          ) : (
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-zinc-900 transition-colors duration-150 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Lihat repository</span>
              <ArrowUpRight
                className="h-4 w-4 text-blue-600 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          )}

          <div className="flex items-center gap-4">
            <a
              href={project.repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap text-zinc-500 transition-colors duration-150 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              aria-label={`Source code ${project.title} di GitHub`}
            >
              <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Source</span>
            </a>

            <button
              type="button"
              onClick={() => onPreview(project)}
              className="inline-flex min-h-[40px] items-center whitespace-nowrap text-zinc-500 transition-colors duration-150 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              Detail
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
