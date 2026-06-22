import { describe, expect, it } from 'vitest';
import { createEvidenceRecord, formatEvidenceCatalog } from '../src/index.js';

describe('evidence layer', () => {
  it('creates normalized evidence records', () => {
    const record = createEvidenceRecord({
      id: 'ev-1',
      kind: 'selector',
      sourceUrl: 'https://example.com',
      selector: '.price',
      text: '1000',
      meta: {
        page: 'landing',
      },
    });

    expect(record.capturedAt).toMatch(/T/);
    expect(record.selector).toBe('.price');
    expect(record.meta.page).toBe('landing');
  });

  it('formats a catalog', () => {
    const text = formatEvidenceCatalog([
      createEvidenceRecord({
        id: 'ev-1',
        kind: 'url',
        sourceUrl: 'https://example.com',
      }),
    ]);

    expect(text).toContain('evidenceKinds');
    expect(text).toContain('https://example.com');
  });
});
