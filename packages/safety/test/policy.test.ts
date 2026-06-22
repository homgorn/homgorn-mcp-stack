import { describe, expect, it } from 'vitest';
import { evaluateWriteAction, resolveSafetyPolicy } from '../src/index.js';

describe('safety policy', () => {
  it('defaults to read-only with confirmation required', () => {
    const policy = resolveSafetyPolicy({ platformName: 'Test', adapters: [] });
    expect(policy.readOnlyByDefault).toBe(true);
    expect(policy.allowWrites).toBe(false);
    expect(policy.requireConfirmationForWrites).toBe(true);
  });

  it('blocks writes when read-only mode is enforced', () => {
    const decision = evaluateWriteAction(
      {
        platformName: 'Test',
        policy: {
          readOnlyByDefault: true,
          allowWrites: false,
          requireConfirmationForWrites: true,
        },
        adapters: [],
      },
      'publish draft',
    );

    expect(decision.allowed).toBe(false);
    expect(decision.requiresConfirmation).toBe(true);
  });
});
