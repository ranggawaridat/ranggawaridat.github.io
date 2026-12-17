import { useEffect, useMemo } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { renderMarkdownHtml, type ArticleNote } from '../utils/notesLoader';

interface ArticleReaderModalProps {
  note: ArticleNote | null;
  allNotes: ArticleNote[];
  onClose: () => void;
  onSelectNote: (note: ArticleNote) => void;
}

export function ArticleReaderModal({
  note,
  allNotes,
  onClose,
  onSelectNote,
}: ArticleReaderModalProps) {
  useEffect(() => {
    if (!note) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [note, onClose]);

  const renderedHtml = useMemo(() => {
    if (!note) return '';
    return renderMarkdownHtml(note.markdown);
  }, [note]);

  if (!note) return null;

  const currentIdx = allNotes.findIndex((n) => n.id === note.id);
  const prevNote = currentIdx > 0 ? allNotes[currentIdx - 1] : null;
  const nextNote =
    currentIdx >= 0 && currentIdx < allNotes.length - 1
      ? allNotes[currentIdx + 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/60 p-3 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reader-title"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white text-zinc-900 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-6 py-4">
          <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs text-zinc-500">
            <time dateTime={note.isoDate} className="font-mono tabular-nums">
              {note.dateLabel}
            </time>
            <span aria-hidden="true">·</span>
            <span className="font-medium text-blue-600">
              {note.categories.join(', ')}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">
              {note.readingMinutes} menit baca
            </span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            aria-label="Tutup artikel"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-8 sm:px-10">
          <header className="border-b border-zinc-200 pb-6">
            <h2
              id="reader-title"
              className="text-balance font-display text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl"
            >
              {note.title}
            </h2>
            {note.description && (
              <p className="mt-3 text-base leading-relaxed text-zinc-600">
                {note.description}
              </p>
            )}
          </header>

          <article
            className="prose-archive mt-7"
            dangerouslySetInnerHTML={{ __html: renderedHtml }}
          />

          <nav
            aria-label="Navigasi antar catatan"
            className="mt-12 grid gap-4 border-t border-zinc-200 pt-6 sm:grid-cols-2"
          >
            {prevNote ? (
              <button
                type="button"
                onClick={() => onSelectNote(prevNote)}
                className="flex flex-col items-start rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-left transition-colors hover:border-zinc-300 hover:bg-zinc-100"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  Lebih Baru
                </span>
                <span className="mt-1 line-clamp-1 font-display text-sm font-semibold text-zinc-900">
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
                className="flex flex-col items-end rounded-xl border border-zinc-200 bg-zinc-50 p-4 text-right transition-colors hover:border-zinc-300 hover:bg-zinc-100"
              >
                <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                  Lebih Lama
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                <span className="mt-1 line-clamp-1 font-display text-sm font-semibold text-zinc-900">
                  {nextNote.title}
                </span>
              </button>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
