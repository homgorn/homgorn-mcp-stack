export type EvidenceKind = 'url' | 'dom' | 'screenshot' | 'selector';

export interface EvidenceRecord {
  id: string;
  kind: EvidenceKind;
  sourceUrl: string | null;
  capturedAt: string;
  title: string | null;
  filePath: string | null;
  selector: string | null;
  text: string | null;
  meta: Record<string, string | number | boolean | null>;
}

export interface CreateEvidenceRecordInput {
  id: string;
  kind: EvidenceKind;
  sourceUrl?: string | null;
  capturedAt?: string;
  title?: string | null;
  filePath?: string | null;
  selector?: string | null;
  text?: string | null;
  meta?: Record<string, string | number | boolean | null>;
}

export function createEvidenceRecord(input: CreateEvidenceRecordInput): EvidenceRecord {
  return {
    id: input.id,
    kind: input.kind,
    sourceUrl: input.sourceUrl ?? null,
    capturedAt: input.capturedAt ?? new Date().toISOString(),
    title: input.title ?? null,
    filePath: input.filePath ?? null,
    selector: input.selector ?? null,
    text: input.text ?? null,
    meta: input.meta ?? {},
  };
}

export function formatEvidenceCatalog(records: EvidenceRecord[]): string {
  return JSON.stringify(
    {
      evidenceKinds: ['url', 'dom', 'screenshot', 'selector'],
      records,
    },
    null,
    2,
  );
}
