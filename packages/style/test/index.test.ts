import { describe, expect, it } from 'vitest';
import { formatStyleGuide, resolveStyleGuide } from '../src/index.js';

describe('style layer', () => {
  it('exposes a human-readable guide', () => {
    const guide = resolveStyleGuide({
      platformName: 'Test',
      style: {
        language: 'ru',
        tone: 'short and direct',
        principles: ['be precise'],
      },
      adapters: [],
    });

    expect(guide.language).toBe('ru');
    expect(guide.principles).toContain('be precise');
  });

  it('formats the guide', () => {
    expect(
      formatStyleGuide({
        platformName: 'Test',
        adapters: [],
      }),
    ).toContain('forbiddenPatterns');
  });
});
