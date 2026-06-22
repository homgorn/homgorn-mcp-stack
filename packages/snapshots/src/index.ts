import type { EvidenceRecord } from '../../evidence/src/index.js';

export type SnapshotKind = 'competitor' | 'portfolio' | 'price';

export interface SnapshotRecord {
  id: string;
  kind: SnapshotKind;
  label: string;
  capturedAt: string;
  sourceUrl: string | null;
  title: string | null;
  summary: string | null;
  tags: string[];
  evidence: EvidenceRecord[];
  metrics: Record<string, string | number | boolean | null>;
}

export interface SnapshotBundle {
  platform: string;
  generatedAt: string;
  records: SnapshotRecord[];
}

export function createSnapshotBundle(platform: string, records: SnapshotRecord[]): SnapshotBundle {
  return {
    platform,
    generatedAt: new Date().toISOString(),
    records,
  };
}

export function formatSnapshotBundle(bundle: SnapshotBundle): string {
  return JSON.stringify(bundle, null, 2);
}

export function summarizeSnapshots(bundle: SnapshotBundle) {
  return {
    platform: bundle.platform,
    generatedAt: bundle.generatedAt,
    total: bundle.records.length,
    kinds: bundle.records.reduce<Record<string, number>>((acc, record) => {
      acc[record.kind] = (acc[record.kind] ?? 0) + 1;
      return acc;
    }, {}),
  };
}
