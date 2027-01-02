import { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Github,
  Instagram,
  Mail,
} from 'lucide-react';
import {
  PROJECT_CATEGORIES,
  PROJECTS,
  type ProjectCategory,
  type ProjectItem,
} from './data/portfolioData';
import { getAllNotes, type ArticleNote } from './utils/notesLoader';
import { ProjectCard } from './components/ProjectCard';
import { ProjectModal } from './components/ProjectModal';
import { ArticleReaderPage } from './components/ArticleReaderPage';
import { AdminPage } from './components/AdminPage';

function isAdminLocation(): boolean {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path.endsWith('/admin') || window.location.hash === '#/admin';
}

function getArticleIdFromLocation(): string | null {
  const match = window.location.hash.match(/^#\/article\/(.+)$/);
  if (!match) return null;
  try {
    return decodeURIComponent(match[1]);
  } catch {
    return null;
  }
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    isAdminLocation()
  );
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProjectCategory
  >('All');
  const [showAllNotes, setShowAllNotes] = useState(false);
  const [notes, setNotes] = useState<ArticleNote[]>(() => getAllNotes());
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [articleId, setArticleId] = useState<string | null>(() =>
    getArticleIdFromLocation()
  );
  const [articleReturnHash, setArticleReturnHash] = useState('');

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(isAdminLocation());
      setArticleId(getArticleIdFromLocation());
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  const refreshNotes = () => {
    setNotes(getAllNotes());
  };

  const handleOpenNote = (note: ArticleNote) => {
    if (!getArticleIdFromLocation()) {
      setArticleReturnHash(isAdminLocation() ? '#/admin' : '');
    }
    window.history.pushState(
      {},
      '',
      `${window.location.pathname}#/article/${encodeURIComponent(note.id)}`
    );
    setArticleId(note.id);
  };

  const handleBackFromArticle = () => {
    const target = articleReturnHash
      ? `${window.location.pathname}${articleReturnHash}`
      : window.location.pathname;
    window.history.pushState({}, '', target);
    setArticleId(null);
    setIsAdminRoute(articleReturnHash === '#/admin');
  };

  const handleBackHome = () => {
    if (window.location.pathname.replace(/\/+$/, '').endsWith('/admin')) {
      const homePath =
        window.location.pathname.replace(/\/admin\/?$/, '/') || '/';
      window.history.pushState({}, '', homePath);
    } else if (window.location.hash === '#/admin') {
      window.history.pushState({}, '', window.location.pathname);
    }
    setIsAdminRoute(false);
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<'All' | ProjectCategory, number> = {
      All: PROJECTS.length,
      'Engineering Lab': 0,
      'Web App': 0,
      'Interactive 3D': 0,
      Game: 0,
    };

    for (const project of PROJECTS) {
      counts[project.category] += 1;
    }

    return counts;
  }, []);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') {
      return PROJECTS;
    }
    return PROJECTS.filter((project) => project.category === selectedCategory);
  }, [selectedCategory]);

  const visibleNotes = showAllNotes ? notes : notes.slice(0, 5);

  if (articleId) {
    return (
      <ArticleReaderPage
        note={notes.find((item) => item.id === articleId) || null}
        allNotes={notes}
        onBack={handleBackFromArticle}
        onSelectNote={handleOpenNote}
      />
    );
  }

  if (isAdminRoute) {
    return (
      <>
        <AdminPage
          onBackHome={handleBackHome}
          onNotesChanged={refreshNotes}
          onOpenNote={handleOpenNote}
        />
      </>
    );
  }

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1000px] items-center justify-between gap-4 px-5 sm:px-6">
          <a
            href="#top"
            aria-label="WRDT - Rangga Waridat"
            title="WRDT"
            className="inline-flex h-10 shrink-0 items-center font-display text-sm font-extrabold tracking-[0.22em] text-zinc-950 uppercase transition-opacity duration-150 hover:opacity-75 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600 sm:text-base"
          >
            WRDT
          </a>

          <nav
            className="flex items-center gap-4 text-xs font-medium text-zinc-500 sm:gap-8 sm:text-sm"
            aria-label="Navigasi utama"
          >
            <a
              href="#articles"
              className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              Notes
            </a>
            <a
              href="#projects"
              className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              Projects
            </a>
            <a
              href="#contact"
              className="shrink-0 whitespace-nowrap transition-colors duration-150 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-blue-600"
            >
              Contact
            </a>
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <a
              href="https://instagram.com/ranggawaridat"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @ranggawaridat"
              title="Instagram @ranggawaridat"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors duration-150 hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="https://github.com/ranggawaridat"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub @ranggawaridat"
              title="GitHub @ranggawaridat"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 transition-colors duration-150 hover:border-zinc-950 hover:bg-zinc-950 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      <main id="top" className="mx-auto max-w-[1000px] px-5 sm:px-6">
        <section className="mt-10 mb-20 border-b border-zinc-200 pb-8 sm:mt-12">
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 text-xs font-semibold tracking-widest text-zinc-500">
            <span className="font-mono text-blue-600 tabular-nums">00 / ARCHIVE</span>
            <span className="font-mono text-zinc-400">RANGGA WARIDAT</span>
          </div>

          <div className="grid grid-cols-1 items-center gap-10 py-10 sm:py-14 md:grid-cols-12 md:gap-12">
            <div className="border-l-2 border-zinc-200 pl-6 sm:pl-8 md:col-span-7">
              <p className="mb-5 max-w-md font-mono text-xs uppercase tracking-[0.16em] text-zinc-500">
                Personal notes &amp; project experiments
              </p>

              <h1 className="text-balance font-display text-[clamp(2.75rem,5.4vw,4.5rem)] font-semibold leading-[0.98] tracking-[-0.04em] text-zinc-950">
                A record of what I learn<span className="text-blue-600">.</span>
              </h1>

              <p className="mt-6 max-w-md text-base leading-relaxed text-zinc-600 sm:text-lg">
                A personal collection of thoughts, notes, and things learned — written down so I can return to them.
              </p>
            </div>

            <div className="flex justify-center md:col-span-5 md:justify-end">
              <div className="relative w-full max-w-[310px]">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-2xl border border-zinc-200 bg-zinc-50/60"
                />
                <div className="relative flex items-end justify-center overflow-hidden rounded-2xl border border-zinc-200 bg-[radial-gradient(#e4e4e7_1px,transparent_1px)] bg-white [background-size:16px_16px] px-6 pt-8 shadow-xs">
                  <img
                    src="./images/rangga-portrait-transparent.png"
                    alt="Rangga Waridat"
                    className="pixel-art-crisp h-[270px] w-auto object-contain drop-shadow-[0_10px_18px_rgba(9,9,11,0.08)] sm:h-[310px]"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between pt-3 text-xs text-zinc-500">
            <span>Learning, writing, remembering.</span>
            <a
              href="#articles"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-zinc-200 text-zinc-800 transition-all duration-150 hover:border-zinc-900 hover:bg-zinc-900 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              aria-label="Lompat ke bagian Notes"
            >
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </section>

        <section
          id="articles"
          className="mb-24 scroll-mt-8"
          aria-labelledby="notes-heading"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 text-xs font-semibold tracking-widest text-zinc-500">
            <h2
              id="notes-heading"
              className="font-mono text-blue-600 tabular-nums"
            >
              01 / NOTES
            </h2>

            <span className="shrink-0 font-mono text-zinc-400 tabular-nums">
              {notes.length} NOTES
            </span>
          </div>

          <div className="divide-y divide-zinc-200 border-b border-zinc-200">
            {visibleNotes.map((note) => (
              <article key={note.id} className="py-7">
                <time
                  dateTime={note.isoDate}
                  className="font-mono text-xs text-zinc-500 tabular-nums"
                >
                  {note.dateLabel}
                </time>
                <h3 className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-zinc-900">
                  <button
                    type="button"
                    onClick={() => handleOpenNote(note)}
                    className="text-left transition-colors duration-150 hover:text-blue-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    {note.title}
                  </button>
                </h3>
                {note.description && (
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed text-zinc-600">
                    {note.description}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => handleOpenNote(note)}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 transition-colors hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                >
                  <span>Baca</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>

          {notes.length > 5 && (
            <div className="mt-5">
              <button
                type="button"
                onClick={() => setShowAllNotes((prev) => !prev)}
                className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
              >
                {showAllNotes
                  ? 'Tampilkan lebih sedikit'
                  : `Tampilkan semua ${notes.length} notes`}
              </button>
            </div>
          )}
        </section>

        <section
          id="projects"
          className="mb-24 scroll-mt-8"
          aria-labelledby="projects-heading"
        >
          <div className="flex items-center justify-between border-b border-zinc-200 pb-4 text-xs font-semibold tracking-widest text-zinc-500">
            <h2
              id="projects-heading"
              className="font-mono text-blue-600 tabular-nums"
            >
              02 / PROJECTS
            </h2>

            <span className="shrink-0 font-mono text-zinc-400 tabular-nums">
              {filteredProjects.length} / {PROJECTS.length} PROJECTS
            </span>
          </div>

          <div
            className="mt-6 flex flex-wrap items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 p-1.5"
            role="tablist"
            aria-label="Filter kategori project"
          >
            {PROJECT_CATEGORIES.map((category) => {
              const isActive = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setSelectedCategory(category)}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
                    isActive
                      ? 'bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200'
                      : 'text-zinc-600 hover:bg-white/60 hover:text-zinc-900'
                  }`}
                >
                  <span>{category}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      isActive ? 'text-blue-600' : 'text-zinc-400'
                    }`}
                  >
                    {categoryCounts[category]}
                  </span>
                </button>
              );
            })}

            <a
              href="https://github.com/ranggawaridat?tab=repositories"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Repository GitHub lainnya"
              className="inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-medium text-zinc-600 transition-all duration-150 hover:bg-white/60 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <span>Other</span>
              <ArrowUpRight
                className="h-3.5 w-3.5 text-zinc-400"
                aria-hidden="true"
              />
            </a>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onPreview={setActiveProject}
              />
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="border-t border-zinc-200 bg-white">
        <div className="mx-auto flex min-h-[104px] max-w-[1000px] items-center justify-between gap-6 px-5 py-6 text-xs text-zinc-500 sm:px-6">
          <p>&copy; 2026 Rangga Waridat</p>

          <div className="flex items-center gap-3">
            <a
              href="mailto:ranggawaridat@gmail.com"
              aria-label="Email ranggawaridat@gmail.com"
              title="ranggawaridat@gmail.com"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Mail className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="https://instagram.com/ranggawaridat"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram @ranggawaridat"
              title="@ranggawaridat"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Instagram className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="https://github.com/ranggawaridat"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub Rangga Waridat"
              title="github.com/ranggawaridat"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-900 hover:text-zinc-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Github className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={activeProject}
        onClose={() => setActiveProject(null)}
      />

    </div>
  );
}
