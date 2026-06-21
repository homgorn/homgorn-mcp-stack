import { readdir, stat } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { PlatformAdapterConfig } from '../../../core/src/manifest.js';

export interface FilesystemRootSnapshot {
  path: string;
  exists: boolean;
  isDirectory: boolean;
  entryCount: number;
  sampleEntries: string[];
}

export interface FilesystemTargetSnapshot {
  id: string;
  label: string;
  readonly: boolean;
  roots: FilesystemRootSnapshot[];
}

const SAMPLE_ENTRY_LIMIT = 12;

async function inspectRoot(rootPath: string): Promise<FilesystemRootSnapshot> {
  const resolvedPath = resolve(rootPath);

  try {
    const stats = await stat(resolvedPath);
    if (!stats.isDirectory()) {
      return {
        path: resolvedPath,
        exists: true,
        isDirectory: false,
        entryCount: 0,
        sampleEntries: [],
      };
    }

    const entries = await readdir(resolvedPath, { withFileTypes: true });
    const names = entries.map((entry) => entry.name).sort((left, right) => left.localeCompare(right));

    return {
      path: resolvedPath,
      exists: true,
      isDirectory: true,
      entryCount: entries.length,
      sampleEntries: names.slice(0, SAMPLE_ENTRY_LIMIT),
    };
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code === 'ENOENT') {
      return {
        path: resolvedPath,
        exists: false,
        isDirectory: false,
        entryCount: 0,
        sampleEntries: [],
      };
    }

    throw error;
  }
}

export async function inspectFilesystemTargets(adapters: PlatformAdapterConfig[]): Promise<FilesystemTargetSnapshot[]> {
  return Promise.all(
    adapters.map(async (adapter) => ({
      id: adapter.id,
      label: adapter.label,
      readonly: adapter.readonly !== false,
      roots: await Promise.all((adapter.roots ?? []).map((root) => inspectRoot(root))),
    })),
  );
}

export function formatFilesystemTargetInspection(targets: FilesystemTargetSnapshot[]): string {
  return JSON.stringify(
    {
      adapterKind: 'filesystem',
      targets,
    },
    null,
    2,
  );
}

