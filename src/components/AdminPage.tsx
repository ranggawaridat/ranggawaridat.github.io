import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  Check,
  Copy,
  Download,
  FileText,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  buildMarkdownFileContent,
  deleteCustomDraftNote,
  getCustomDraftNotes,
  parseMarkdownNote,
  renderMarkdownHtml,
  saveCustomDraftNote,
  slugifyFilename,
  type ArticleNote,
} from '../utils/notesLoader';

interface AdminPageProps {
  onBackHome: () => void;
  onNotesChanged: () => void;
  onOpenNote: (note: ArticleNote) => void;
}

type StudioTab = 'editor' | 'drafts' | 'guide';

const DEFAULT_BODY = `## 1. Pendahuluan

Tuliskan ringkasan atau catatan teknis Anda di sini.

\`\`\`go
package main

import "fmt"

func main() {
    fmt.Println("Hello, Rangga!")
}
\`\`\`

> Catatan penting untuk referensi di masa depan.`;

export function AdminPage({
  onBackHome,
  onNotesChanged,
  onOpenNote,
}: AdminPageProps) {
  const [tab, setTab] = useState<StudioTab>('editor');
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [categoriesInput, setCategoriesInput] = useState(
    'Golang, Backend Engineering'
  );
  const [tagsInput, setTagsInput] = useState('go, notes');
  const [description, setDescription] = useState('');
  const [markdown, setMarkdown] = useState(DEFAULT_BODY);
  const [copied, setCopied] = useState(false);
  const [savedFeedback, setSavedFeedback] = useState(false);
  const [drafts, setDrafts] = useState<ArticleNote[]>(() =>
    getCustomDraftNotes()
  );

  const generatedFilename = useMemo(
    () => slugifyFilename(date, title || 'artikel-baru'),
    [date, title]
  );

  const generatedFileContent = useMemo(() => {
    const categories = categoriesInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const tags = tagsInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    return buildMarkdownFileContent({
      title: title.trim() || 'Artikel Baru',
      date,
      description: description.trim() || 'Catatan belajar dan eksperimen.',
      categories,
      tags,
      markdown,
    });
  }, [title, date, description, categoriesInput, tagsInput, markdown]);

  const previewHtml = useMemo(
    () => renderMarkdownHtml(markdown),
    [markdown]
  );

  const handleSaveToLocalDrafts = () => {
    const note = parseMarkdownNote(
      generatedFileContent,
      generatedFilename,
      true
    );
    const updated = saveCustomDraftNote(note);
    setDrafts(updated);
    onNotesChanged();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  const handleDownloadMarkdown = () => {
    const blob = new Blob([generatedFileContent], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = generatedFilename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(generatedFileContent);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in non-HTTPS context
    }
  };

  const handleDeleteDraft = (id: string) => {
    const next = deleteCustomDraftNote(id);
    setDrafts(next);
    onNotesChanged();
  };

  const insertSnippet = (snippet: string) => {
    setMarkdown((prev) => `${prev.trimEnd()}\n\n${snippet}`);
  };

  return (
    <div className="min-h-screen bg-white text-zinc-900">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto flex min-h-[72px] max-w-[1120px] flex-wrap items-center justify-between gap-4 px-5 sm:px-6">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={onBackHome}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Kembali ke Web</span>
            </button>
            <span className="font-display text-base font-bold tracking-tight text-zinc-900">
              Admin · Article Studio
            </span>
          </div>

          <div className="flex items-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 p-1">
            {(
              [
                { id: 'editor', label: 'Tulis Artikel', icon: Plus },
                {
                  id: 'drafts',
                  label: `Draft Lokal (${drafts.length})`,
                  icon: FileText,
                },
                { id: 'guide', label: 'Cara Publish', icon: BookOpen },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200'
                      : 'text-zinc-600 hover:text-zinc-950'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1120px] px-5 py-10 sm:px-6">
        {tab === 'editor' && (
          <div className="grid gap-8 lg:grid-cols-2">
            <div className="flex flex-col gap-4">
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Judul Artikel
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Contoh: Optimasi Indexing PostgreSQL"
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Tanggal
                  </label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3 py-2.5 font-mono text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Kategori
                  </label>
                  <input
                    type="text"
                    value={categoriesInput}
                    onChange={(e) => setCategoriesInput(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                    Tags
                  </label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={(e) => setTagsInput(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 focus:border-blue-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-zinc-600">
                  Deskripsi Singkat
                </label>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ringkasan singkat yang muncul di bagian Notes"
                  className="w-full rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 placeholder-zinc-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-medium text-zinc-600">
                    Konten Markdown
                  </label>
                  <div className="flex items-center gap-1.5 text-xs">
                    <button
                      type="button"
                      onClick={() => insertSnippet('## Subjudul Baru')}
                      className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1 text-zinc-700 hover:bg-zinc-100"
                    >
                      + Heading
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        insertSnippet('```go\n// tulis kode di sini\n```')
                      }
                      className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1 text-zinc-700 hover:bg-zinc-100"
                    >
                      + Code
                    </button>
                    <button
                      type="button"
                      onClick={() => insertSnippet('> Catatan penting')}
                      className="rounded border border-zinc-200 bg-zinc-50 px-2 py-1 text-zinc-700 hover:bg-zinc-100"
                    >
                      + Quote
                    </button>
                  </div>
                </div>
                <textarea
                  rows={13}
                  value={markdown}
                  onChange={(e) => setMarkdown(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-900 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleSaveToLocalDrafts}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-600"
                >
                  {savedFeedback ? (
                    <>
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>Tersimpan di Draft Lokal</span>
                    </>
                  ) : (
                    <>
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Simpan ke Draft Lokal</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download .md</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:bg-zinc-50"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" aria-hidden="true" />
                      <span>Copy File .md</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="flex flex-col rounded-xl border border-zinc-200 bg-white">
              <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-50 px-4 py-3 text-xs text-zinc-500">
                <span>Live Preview</span>
                <span className="font-mono text-blue-600">
                  src/content/notes/{generatedFilename}
                </span>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <h2 className="font-display text-2xl font-bold text-zinc-950">
                  {title.trim() || 'Artikel Baru'}
                </h2>
                <p className="mt-1.5 font-mono text-xs text-zinc-500">
                  {date} · {categoriesInput}
                </p>
                {description && (
                  <p className="mt-3 text-sm text-zinc-600">{description}</p>
                )}
                <div
                  className="prose-archive mt-6 border-t border-zinc-200 pt-5"
                  dangerouslySetInnerHTML={{ __html: previewHtml }}
                />
              </div>
            </div>
          </div>
        )}

        {tab === 'drafts' && (
          <div className="space-y-4">
            {drafts.length === 0 ? (
              <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-8 text-center">
                <p className="text-sm text-zinc-700">
                  Belum ada draft artikel lokal di browser ini.
                </p>
              </div>
            ) : (
              drafts.map((draft) => (
                <div
                  key={draft.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-200 bg-white p-5"
                >
                  <div>
                    <p className="font-mono text-xs text-zinc-500">
                      {draft.dateLabel} · {draft.filename}
                    </p>
                    <h3 className="mt-1 font-display text-lg font-semibold text-zinc-900">
                      {draft.title}
                    </h3>
                    <p className="mt-1 text-xs text-zinc-600">
                      {draft.description}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onBackHome();
                        onOpenNote(draft);
                      }}
                      className="rounded-lg border border-zinc-200 px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                    >
                      Baca
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteDraft(draft.id)}
                      className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {tab === 'guide' && (
          <div className="max-w-3xl space-y-6 text-sm leading-relaxed text-zinc-700">
            <div className="rounded-xl border border-zinc-200 bg-zinc-50 p-6">
              <h2 className="font-display text-base font-semibold text-zinc-950">
                Cara Menambah Artikel ke GitHub Pages Statis
              </h2>
              <ol className="mt-3 list-decimal space-y-2 pl-5">
                <li>
                  Tulis artikel di tab <strong>Tulis Artikel</strong> lalu klik{' '}
                  <strong>Download .md</strong>.
                </li>
                <li>
                  Masukkan file <code className="font-mono text-xs">.md</code>{' '}
                  tersebut ke folder{' '}
                  <code className="font-mono text-xs text-blue-600">
                    src/content/notes/
                  </code>{' '}
                  di repository GitHub Anda.
                </li>
                <li>
                  Commit dan push ke branch <code className="font-mono text-xs">main</code>.
                  Workflow <code className="font-mono text-xs">.github/workflows/deploy.yml</code>{' '}
                  akan otomatis build menjadi static site di <code className="font-mono text-xs">dist/</code> dan deploy ke GitHub Pages.
                </li>
              </ol>
            </div>

            <div className="rounded-xl border border-zinc-200 bg-white p-6">
              <p className="mb-2 font-mono text-xs text-zinc-500">
                Format Frontmatter Markdown (.md)
              </p>
              <pre className="overflow-x-auto rounded-lg bg-zinc-50 p-4 font-mono text-xs leading-relaxed text-zinc-800">{`---
layout: post
title: "Judul Artikel"
date: 2026-12-17
description: "Ringkasan singkat artikel."
categories: [Golang, Backend Engineering]
tags: [go, backend]
---

## Pendahuluan

Isi artikel dalam format Markdown.`}</pre>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
