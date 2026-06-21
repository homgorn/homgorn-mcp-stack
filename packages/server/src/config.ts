import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { PlatformConfig } from '../../core/src/manifest.js';

function assertPlatformConfig(value: unknown): asserts value is PlatformConfig {
  if (!value || typeof value !== 'object') {
    throw new Error('Platform config must be a JSON object');
  }

  const candidate = value as Partial<PlatformConfig>;

  if (typeof candidate.platformName !== 'string' || candidate.platformName.trim() === '') {
    throw new Error('Platform config is missing platformName');
  }

  if (!Array.isArray(candidate.adapters)) {
    throw new Error('Platform config is missing adapters');
  }

  for (const adapter of candidate.adapters) {
    if (!adapter || typeof adapter !== 'object') {
      throw new Error('Each adapter must be an object');
    }

    if (typeof adapter.id !== 'string' || adapter.id.trim() === '') {
      throw new Error('Each adapter must have a non-empty id');
    }

    if (typeof adapter.kind !== 'string' || adapter.kind.trim() === '') {
      throw new Error(`Adapter ${adapter.id} is missing kind`);
    }

    if (typeof adapter.label !== 'string' || adapter.label.trim() === '') {
      throw new Error(`Adapter ${adapter.id} is missing label`);
    }
  }
}

export async function loadPlatformConfig(configPath = process.env.MCP_PLATFORM_CONFIG ?? resolve(process.cwd(), 'config/example.platform.json')): Promise<PlatformConfig> {
  const raw = await readFile(configPath, 'utf8');
  const parsed: unknown = JSON.parse(raw);
  assertPlatformConfig(parsed);
  return parsed;
}

