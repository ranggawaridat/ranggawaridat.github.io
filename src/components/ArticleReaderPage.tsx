import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  ListTree,
} from 'lucide-react';
import {
  renderMarkdownHtml,
  type ArticleNote,
} from '../utils/notesLoader';

interface ArticleReaderPageProps {
  note: ArticleNote | null;
  allNotes: ArticleNote[];
  onBack: () => void;
  onSelectNote: (note: ArticleNote) => void;
}

interface TocItem {
  id: string;
  level: number;
  text: string;
}

function extractToc(html: string): TocItem[] {
  const documentFragment = new DOMParser().parseFromString(html, 'text/html');
  return Array.from(
    documentFragment.querySelectorAll<HTMLElement>('h2[id], h3[id]')
  )
    .filter((heading) => heading.id !== 'daftar-isi')
    .map((heading) => ({
      id: heading.id,
      level: Number(heading.tagName.slice(1)),
      text: heading.textContent?.trim() || '',
    }))
    .filter((item) => item.text);
}

function TocList({
  items,
  activeId,
  onNavigate,
}: {
  items: TocItem[];
  activeId: string;
  onNavigate: (id: string) => void;
}) {
  return (
    <ol className="space-y-1">
      {items.map((item) => (
        <li key={item.id} className={item.level === 3 ? 'pl-3' : ''}>
          <button
            type="button"
            onClick={() => onNavigate(item.id)}
            className={`w-full rounded-lg px-3 py-2 text-left text-sm leading-snug transition-colors ${
              activeId === item.id
                ? 'bg-blue-50 font-semibold text-blue-700'
                : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950'
            }`}
          >
            {item.text}
          </button>
        </li>
      ))}
    </ol>
  );
}

export function ArticleReaderPage({
  note,
  allNotes,
  onBack,
  onSelectNote,
}: ArticleReaderPageProps) {
  const [activeHeadingId, setActiveHeadingId] = useState('');
  const [readingProgress, setReadingProgress] = useState(0);

  const renderedHtml = useMemo(
    () => (note ? renderMarkdownHtml(note.markdown) : ''),
    [note]
  );
  const tocItems = useMemo(() => extractToc(renderedHtml), [renderedHtml]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setActiveHeadingId('');
  }, [note?.id]);

  useEffect(() => {
    const updateProgress = () => {
      const scrollableHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      setReadingProgress(
        scrollableHeight > 0
          ? Math.min(100, Math.max(0, (window.scrollY / scrollableHeight) * 100))
          : 0
      );
    };

    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [note?.id]);

  useEffect(() => {
    if (!note) return;
    const headings = Array.from(
      document.querySelectorAll<HTMLElement>(
        '.article-reading-content h2[id], .article-reading-content h3[id]'
      )
    );
    if (headings.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveHeadingId(visible[0].target.id);
      },
      { rootMargin: '-12% 0px -72% 0px', threshold: 0 }
    );

    for (const heading of headings) observer.observe(heading);
    return () => observer.disconnect();
  }, [note?.id, renderedHtml]);

  if (!note) {
    return (
      <main className="grid min-h-screen place-items-center bg-zinc-50 px-6 text-center">
        <div>
          <p className="font-mono text-sm text-zinc-500">404 / ARTICLE</p>
          <h1 className="mt-3 font-display text-3xl font-bold text-zinc-950">
            Artikel tidak ditemukan
          </h1>
          <button
            type="button"
            onClick={onBack}
            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-zinc-950 px-4 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali
          </button>
        </div>
      </main>
    );
  }

  const currentIdx = allNotes.findIndex((item) => item.id === note.id);
  const prevNote = currentIdx > 0 ? allNotes[currentIdx - 1] : null;
  const nextNote =
    currentIdx >= 0 && currentIdx < allNotes.length - 1
      ? allNotes[currentIdx + 1]
      : null;

  const navigateToHeading = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  };

  const handleArticleClick = (event: React.MouseEvent<HTMLElement>) => {
    const target = (event.target as HTMLElement).closest<HTMLAnchorElement>(
      'a[href^="#"]'
    );
    if (!target) return;
    const id = decodeURIComponent(target.hash.slice(1));
    if (!id || !document.getElementById(id)) return;
    event.preventDefault();
    navigateToHeading(id);
  };

  return (
    <div className="min-h-screen bg-[#f7f7f4] text-zinc-900">
      <div
        className="fixed inset-x-0 top-0 z-50 h-1 bg-blue-600"
        style={{ width: `${readingProgress}%` }}
        aria-hidden="true"
      />

      <header className="border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex min-h-[72px] max-w-[1180px] items-center justify-between px-5 sm:px-6">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-zinc-600 transition-colors hover:text-zinc-950"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Kembali
          </button>
          <span className="font-display text-sm font-extrabold tracking-[0.22em] text-zinc-950">
            WRDT
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-[1180px] px-5 py-10 sm:px-6 sm:py-14">
        <header className="mx-auto max-w-[760px]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs text-zinc-500">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
              <time dateTime={note.isoDate}>{note.dateLabel}</time>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
              {note.readingMinutes} menit baca
            </span>
          </div>
          <h1 className="mt-5 text-balance font-display text-4xl font-extrabold leading-tight tracking-tight text-zinc-950 sm:text-5xl">
            {note.title}
          </h1>
          {note.description && (
            <p className="mt-5 text-lg leading-relaxed text-zinc-600">
              {note.description}
            </p>
          )}
          <div className="mt-5 flex flex-wrap gap-2">
            {note.categories.map((category) => (
              <span
                key={category}
                className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700"
              >
                {category}
              </span>
            ))}
          </div>
        </header>

        <div className="mt-10 grid items-start gap-8 lg:grid-cols-[220px_minmax(0,760px)] lg:justify-center">
          {tocItems.length > 0 && (
            <aside className="hidden lg:block">
              <div className="sticky top-8 rounded-xl border border-zinc-200 bg-white p-4 shadow-sm">
                <div className="mb-3 flex items-center gap-2 px-2 text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  <ListTree className="h-4 w-4" aria-hidden="true" />
                  Daftar Isi
                </div>
                <TocList
                  items={tocItems}
                  activeId={activeHeadingId}
                  onNavigate={navigateToHeading}
                />
              </div>
            </aside>
          )}

          <div className="min-w-0">
            {tocItems.length > 0 && (
              <details className="mb-6 rounded-xl border border-zinc-200 bg-white p-4 lg:hidden">
                <summary className="cursor-pointer font-display text-sm font-semibold text-zinc-900">
                  Daftar Isi
                </summary>
                <div className="mt-3">
                  <TocList
                    items={tocItems}
                    activeId={activeHeadingId}
                    onNavigate={navigateToHeading}
                  />
                </div>
              </details>
            )}

            <article
              className="article-reading-content prose-archive rounded-2xl border border-zinc-200 bg-white px-5 py-7 shadow-sm sm:px-9 sm:py-10"
              dangerouslySetInnerHTML={{ __html: renderedHtml }}
              onClick={handleArticleClick}
            />

            <nav
              aria-label="Navigasi antar catatan"
              className="mt-8 grid gap-4 sm:grid-cols-2"
            >
              {prevNote ? (
                <button
                  type="button"
                  onClick={() => onSelectNote(prevNote)}
                  className="rounded-xl border border-zinc-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300"
                >
                  <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    Lebih Baru
                  </span>
                  <span className="mt-2 block font-display text-sm font-semibold text-zinc-900">
                    {prevNote.title}
                  </span>
                </button>
              ) : (
                <div />
              )}
              {nextNote && (
                <button
                  type="button"
                  onClick={() => onSelectNote(nextNote)}
                  className="rounded-xl border border-zinc-200 bg-white p-5 text-right shadow-sm transition hover:-translate-y-0.5 hover:border-zinc-300"
                >
                  <span className="inline-flex items-center justify-end gap-1.5 text-xs text-zinc-500">
                    Lebih Lama
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <span className="mt-2 block font-display text-sm font-semibold text-zinc-900">
                    {nextNote.title}
                  </span>
                </button>
              )}
            </nav>
          </div>
        </div>
      </main>
    </div>
  );
}
