import { describe, expect, it } from 'vitest';
import { createEvidenceRecord } from '../../evidence/src/index.js';
import { createSnapshotBundle } from '../../snapshots/src/index.js';
import {
  exportSnapshotBundleToCsv,
  exportSnapshotBundleToJson,
  exportSnapshotBundleToMarkdown,
  exportWordPressImportBundleToJson,
  toWordPressImportBundle,
} from '../src/index.js';

describe('exporters', () => {
  const bundle = createSnapshotBundle('homgorn-mcp-stack', [
    {
      id: 'price-1',
      kind: 'price',
      label: 'Pricing snapshot',
      capturedAt: '2026-06-22T00:00:00.000Z',
      sourceUrl: 'https://example.com/pricing',
      title: 'Pricing',
      summary: 'Pricing table snapshot',
      tags: ['seo', 'kwork'],
      evidence: [
        createEvidenceRecord({
          id: 'ev-1',
          kind: 'selector',
          sourceUrl: 'https://example.com/pricing',
          selector: '.price',
        }),
      ],
      metrics: {
        price: 120000,
      },
    },
  ]);

  it('exports markdown, json, and csv', () => {
    expect(exportSnapshotBundleToMarkdown(bundle)).toContain('# homgorn-mcp-stack');
    expect(exportSnapshotBundleToJson(bundle)).toContain('"kind": "price"');
    expect(exportSnapshotBundleToCsv(bundle)).toContain('price-1,price');
  });

  it('builds a wordpress import bundle', () => {
    const importBundle = toWordPressImportBundle(bundle);
    expect(exportWordPressImportBundleToJson(importBundle)).toContain('"price_table"');
    expect(importBundle.items[0].categories).toEqual(['price']);
  });
});
