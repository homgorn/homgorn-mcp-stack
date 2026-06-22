import { describe, expect, it } from 'vitest';
import { createEvidenceRecord } from '../../evidence/src/index.js';
import { createSnapshotBundle, formatSnapshotBundle, summarizeSnapshots } from '../src/index.js';

describe('snapshot layer', () => {
  it('summarizes competitor, portfolio, and price records', () => {
    const bundle = createSnapshotBundle('homgorn-mcp-stack', [
      {
        id: 's1',
        kind: 'competitor',
        label: 'Competitor A',
        capturedAt: '2026-06-22T00:00:00.000Z',
        sourceUrl: 'https://example.com/a',
        title: 'A',
        summary: 'Competitor snapshot',
        tags: ['kwork'],
        evidence: [
          createEvidenceRecord({
            id: 'ev-1',
            kind: 'url',
            sourceUrl: 'https://example.com/a',
          }),
        ],
        metrics: {
          price: 1000,
        },
      },
    ]);

    expect(summarizeSnapshots(bundle).kinds.competitor).toBe(1);
    expect(formatSnapshotBundle(bundle)).toContain('Competitor snapshot');
  });
});
