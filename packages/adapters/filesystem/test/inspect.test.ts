import { mkdtemp, mkdir, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { inspectFilesystemTargets } from '../src/index.js';

describe('inspectFilesystemTargets', () => {
  it('summarizes existing and missing roots', async () => {
    const rootDir = await mkdtemp(join(tmpdir(), 'mcp-fs-'));
    await mkdir(join(rootDir, 'docs'));
    await writeFile(join(rootDir, 'README.md'), 'hello', 'utf8');

    const result = await inspectFilesystemTargets([
      {
        id: 'local',
        kind: 'filesystem',
        label: 'Local',
        roots: [rootDir, join(rootDir, 'missing')],
      },
    ]);

    expect(result).toHaveLength(1);
    expect(result[0].roots).toHaveLength(2);
    expect(result[0].roots[0].exists).toBe(true);
    expect(result[0].roots[0].entryCount).toBeGreaterThan(0);
    expect(result[0].roots[0].sampleEntries).toContain('README.md');
    expect(result[0].roots[1].exists).toBe(false);
  });
});

