import type { SnapshotBundle, SnapshotRecord } from '../../snapshots/src/index.js';

export interface WordPressImportItem {
  type: 'post' | 'page' | 'faq' | 'price_table';
  slug: string;
  title: string;
  content: string;
  tags: string[];
  categories: string[];
  sourceUrl: string | null;
}

export interface WordPressImportBundle {
  generatedAt: string;
  sourcePlatform: string;
  items: WordPressImportItem[];
}

function escapeCsv(value: string | number | boolean | null | undefined): string {
  const text = value === null || value === undefined ? '' : String(value);
  if (/[,"\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function snapshotToMarkdown(record: SnapshotRecord): string {
  const lines = [
    `# ${record.title ?? record.label}`,
    '',
    `- Kind: ${record.kind}`,
    `- Source: ${record.sourceUrl ?? 'n/a'}`,
    `- Captured: ${record.capturedAt}`,
    `- Tags: ${record.tags.join(', ') || 'n/a'}`,
    '',
    record.summary ?? '',
  ];

  return lines.join('\n').trim() + '\n';
}

function snapshotToWordPressImportItem(record: SnapshotRecord): WordPressImportItem {
  return {
    type: record.kind === 'price' ? 'price_table' : record.kind === 'portfolio' ? 'page' : 'post',
    slug: record.id,
    title: record.title ?? record.label,
    content: record.summary ?? '',
    tags: record.tags,
    categories: [record.kind],
    sourceUrl: record.sourceUrl,
  };
}

export function exportSnapshotBundleToMarkdown(bundle: SnapshotBundle): string {
  return [
    `# ${bundle.platform}`,
    '',
    `Generated: ${bundle.generatedAt}`,
    '',
    ...bundle.records.map((record) => snapshotToMarkdown(record)),
  ].join('\n');
}

export function exportSnapshotBundleToJson(bundle: SnapshotBundle): string {
  return JSON.stringify(bundle, null, 2);
}

export function exportSnapshotBundleToCsv(bundle: SnapshotBundle): string {
  const header = ['id', 'kind', 'label', 'capturedAt', 'sourceUrl', 'title', 'summary', 'tags'];
  const rows = bundle.records.map((record) => [
    record.id,
    record.kind,
    record.label,
    record.capturedAt,
    record.sourceUrl,
    record.title,
    record.summary,
    record.tags.join('|'),
  ]);

  return [header, ...rows].map((row) => row.map(escapeCsv).join(',')).join('\n');
}

export function toWordPressImportBundle(bundle: SnapshotBundle): WordPressImportBundle {
  return {
    generatedAt: bundle.generatedAt,
    sourcePlatform: bundle.platform,
    items: bundle.records.map(snapshotToWordPressImportItem),
  };
}

export function exportWordPressImportBundleToJson(bundle: WordPressImportBundle): string {
  return JSON.stringify(bundle, null, 2);
}
