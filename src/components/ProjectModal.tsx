import { useEffect, useState } from 'react';
import { ArrowUpRight, Code2, X } from 'lucide-react';
import type { ProjectItem } from '../data/portfolioData';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  const [imageFailed, setImageFailed] = useState(false);

  useEffect(() => {
    setImageFailed(false);
  }, [project]);

  useEffect(() => {
    if (!project) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <div className="flex min-w-0 items-center gap-2 text-xs text-zinc-500">
            <span className="font-mono font-medium text-zinc-400 tabular-nums">
              {project.index}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-blue-600">{project.category}</span>
            <span aria-hidden="true">·</span>
            <span className="truncate">{project.sourceLabel}</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            aria-label="Tutup pratinjau"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="aspect-[16/10] w-full overflow-hidden border-b border-zinc-200 bg-zinc-100">
          {!imageFailed ? (
            <img
              src={project.image}
              alt={`Tangkapan layar penuh ${project.title}`}
              referrerPolicy="no-referrer"
              onError={() => setImageFailed(true)}
              className="h-full w-full object-cover object-top"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-zinc-100 p-8 text-center text-zinc-500">
              {project.title}
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8">
          <h2
            id="project-modal-title"
            className="font-display text-2xl font-semibold tracking-tight text-zinc-900"
          >
            {project.title}
          </h2>

          <p className="mt-2 text-sm leading-relaxed text-zinc-600">
            {project.description}
          </p>

          <div className="mt-6 grid gap-6 border-t border-zinc-200 pt-6 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-zinc-400">Highlight</p>
              <ul className="mt-2.5 space-y-2 text-sm text-zinc-700">
                {project.highlights.map((item) => (
                  <li key={item} className="leading-relaxed">
                    — {item}
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-400">Teknologi</p>
              <p className="mt-2.5 text-sm font-medium text-zinc-800">
                {project.stack.join(' · ')}
              </p>

              <div className="mt-6 flex flex-wrap gap-3">
                {project.liveUrl && (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    <span>Buka Live Web</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}

                <a
                  href={project.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-800 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <Code2 className="h-4 w-4" aria-hidden="true" />
                  <span>Repository</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
