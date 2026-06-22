import type { PlatformConfig, SafetyPolicy } from '../../core/src/manifest.js';

export interface SafetyDecision {
  action: string;
  allowed: boolean;
  requiresConfirmation: boolean;
  reason: string;
}

export function resolveSafetyPolicy(config: PlatformConfig): SafetyPolicy {
  return {
    readOnlyByDefault: config.policy?.readOnlyByDefault ?? true,
    allowWrites: config.policy?.allowWrites ?? false,
    requireConfirmationForWrites: config.policy?.requireConfirmationForWrites ?? true,
  };
}

export function evaluateWriteAction(
  config: PlatformConfig,
  action: string,
  confirmed = false,
): SafetyDecision {
  const policy = resolveSafetyPolicy(config);

  if (!policy.readOnlyByDefault) {
    return {
      action,
      allowed: confirmed || !policy.requireConfirmationForWrites,
      requiresConfirmation: policy.requireConfirmationForWrites,
      reason: policy.requireConfirmationForWrites && !confirmed ? 'Confirmation required' : 'Write mode enabled',
    };
  }

  if (!policy.allowWrites) {
    return {
      action,
      allowed: false,
      requiresConfirmation: true,
      reason: 'Read-only mode is enforced',
    };
  }

  return {
    action,
    allowed: confirmed,
    requiresConfirmation: true,
    reason: confirmed ? 'Confirmed write allowed' : 'Confirmation required',
  };
}

export function formatSafetyPolicy(config: PlatformConfig): string {
  return JSON.stringify(
    {
      policy: resolveSafetyPolicy(config),
    },
    null,
    2,
  );
}
