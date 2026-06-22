import type { PlatformConfig } from '../../core/src/manifest.js';

export interface StyleGuide {
  language: string;
  tone: string;
  principles: string[];
  forbiddenPatterns: string[];
  preferredPatterns: string[];
}

export function resolveStyleGuide(config: PlatformConfig): StyleGuide {
  return {
    language: config.style?.language ?? 'ru',
    tone: config.style?.tone ?? 'direct, factual, concise',
    principles: config.style?.principles ?? [
      'lead with the answer',
      'avoid fluff',
      'keep the user safe from account risk',
      'write like a human operator, not a template',
    ],
    forbiddenPatterns: [
      'overexplaining obvious steps',
      'marketing language',
      'generic AI disclaimers',
    ],
    preferredPatterns: [
      'short paragraphs',
      'specific filenames and commands',
      'clear safety gates',
    ],
  };
}

export function formatStyleGuide(config: PlatformConfig): string {
  return JSON.stringify(
    {
      style: resolveStyleGuide(config),
    },
    null,
    2,
  );
}
