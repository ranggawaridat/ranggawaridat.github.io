import { marked, Renderer } from 'marked';

export interface ArticleNote {
  id: string;
  slug: string;
  filename: string;
  title: string;
  description: string;
  dateLabel: string;
  isoDate: string;
  categories: string[];
  tags: string[];
  markdown: string;
  readingMinutes: number;
  isLocalDraft?: boolean;
}

const CUSTOM_NOTES_STORAGE_KEY = 'rw_custom_notes_v1';

const rawMarkdownFiles = import.meta.glob('../content/notes/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

export function formatIsoDateLabel(isoDate: string): string {
  const parts = isoDate.slice(0, 10).split('-');
  if (parts.length !== 3) return isoDate;
  const [year, monthStr, dayStr] = parts;
  const monthIdx = Number(monthStr) - 1;
  const day = Number(dayStr);
  if (Number.isNaN(monthIdx) || Number.isNaN(day) || !MONTHS_ID[monthIdx]) {
    return isoDate;
  }
  return `${day} ${MONTHS_ID[monthIdx]} ${year}`;
}

function stripQuotes(val: string): string {
  const trimmed = val.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1);
  }
  return trimmed;
}

function parseListField(val: string): string[] {
  const cleaned = val.trim().replace(/^\[/, '').replace(/\]$/, '');
  if (!cleaned) return [];
  return cleaned
    .split(',')
    .map((item) => stripQuotes(item))
    .filter(Boolean);
}

export function estimateReadingMinutes(markdown: string): number {
  const words = markdown.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}

export function parseMarkdownNote(
  rawContent: string,
  filename: string,
  isLocalDraft = false
): ArticleNote {
  const match = rawContent.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const frontmatterRaw = match ? match[1] : '';
  const body = match ? match[2].trim() : rawContent.trim();

  const meta: Record<string, string> = {};
  for (const line of frontmatterRaw.split(/\r?\n/)) {
    const colonIdx = line.indexOf(':');
    if (colonIdx === -1) continue;
    const key = line.slice(0, colonIdx).trim();
    const value = line.slice(colonIdx + 1).trim();
    if (key) meta[key] = value;
  }

  const baseName = filename.replace(/\.md$/i, '');
  const dateFromFileMatch = baseName.match(/^(\d{4}-\d{2}-\d{2})-(.+)$/);
  const isoDate = (meta.date ? stripQuotes(meta.date).slice(0, 10) : dateFromFileMatch?.[1]) || '2026-01-01';
  const slug = dateFromFileMatch?.[2] || baseName;

  const title = meta.title ? stripQuotes(meta.title) : slug.replace(/-/g, ' ');
  const description = meta.description ? stripQuotes(meta.description) : '';
  const categories = meta.categories ? parseListField(meta.categories) : ['Engineering'];
  const tags = meta.tags ? parseListField(meta.tags) : [];

  return {
    id: `${isLocalDraft ? 'draft-' : ''}${baseName}`,
    slug,
    filename,
    title,
    description,
    dateLabel: formatIsoDateLabel(isoDate),
    isoDate,
    categories: categories.length > 0 ? categories : ['Engineering'],
    tags,
    markdown: body,
    readingMinutes: estimateReadingMinutes(body),
    isLocalDraft,
  };
}

function compareNotesDesc(a: ArticleNote, b: ArticleNote): number {
  const dateDiff = b.isoDate.localeCompare(a.isoDate);
  if (dateDiff !== 0) return dateDiff;
  return b.filename.localeCompare(a.filename);
}

export function getBundledNotes(): ArticleNote[] {
  const parsed = Object.entries(rawMarkdownFiles).map(([filepath, raw]) => {
    const filename = filepath.split('/').pop() || 'note.md';
    return parseMarkdownNote(raw, filename, false);
  });

  return parsed.sort(compareNotesDesc);
}

export function getCustomDraftNotes(): ArticleNote[] {
  try {
    const raw = localStorage.getItem(CUSTOM_NOTES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ArticleNote[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomDraftNote(note: ArticleNote): ArticleNote[] {
  const current = getCustomDraftNotes().filter((item) => item.id !== note.id);
  const next = [note, ...current].sort(compareNotesDesc);
  localStorage.setItem(CUSTOM_NOTES_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function deleteCustomDraftNote(id: string): ArticleNote[] {
  const next = getCustomDraftNotes().filter((item) => item.id !== id);
  localStorage.setItem(CUSTOM_NOTES_STORAGE_KEY, JSON.stringify(next));
  return next;
}

export function getAllNotes(): ArticleNote[] {
  const custom = getCustomDraftNotes();
  const bundled = getBundledNotes();
  return [...custom, ...bundled].sort(compareNotesDesc);
}

function sanitizeHtml(html: string): string {
  return html
    .replace(/<(script|iframe|object|embed|style)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<(script|iframe|object|embed|style)[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi, '$1="#"');
}

export function renderMarkdownHtml(markdown: string): string {
  const renderer = new Renderer();
  const headingIds = new Map<string, number>();

  renderer.heading = function ({ tokens, depth }) {
    const inlineHtml = this.parser.parseInline(tokens);
    const plainText = inlineHtml
      .replace(/<[^>]*>/g, '')
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
    const baseId = slugifyHeading(plainText);
    const count = headingIds.get(baseId) || 0;
    headingIds.set(baseId, count + 1);
    const id = count === 0 ? baseId : `${baseId}-${count + 1}`;

    return `<h${depth} id="${id}">${inlineHtml}</h${depth}>`;
  };

  const rawHtml = marked.parse(markdown, {
    async: false,
    renderer,
  }) as string;
  return sanitizeHtml(rawHtml);
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/&/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');
}

export function buildMarkdownFileContent(input: {
  title: string;
  date: string;
  description: string;
  categories: string[];
  tags: string[];
  markdown: string;
}): string {
  const safeTitle = input.title.replace(/"/g, '\\"');
  const safeDesc = input.description.replace(/"/g, '\\"');
  const cats = input.categories.length > 0 ? input.categories.join(', ') : 'Backend Engineering';
  const tagList = input.tags.length > 0 ? input.tags.join(', ') : 'go, notes';

  return `---
layout: post
title: "${safeTitle}"
date: ${input.date}
description: "${safeDesc}"
categories: [${cats}]
tags: [${tagList}]
---

${input.markdown.trim()}
`;
}

export function slugifyFilename(date: string, title: string): string {
  const cleanSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
  return `${date}-${cleanSlug || 'artikel-baru'}.md`;
}
