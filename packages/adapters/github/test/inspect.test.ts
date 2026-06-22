import { describe, expect, it } from 'vitest';
import { inspectGitHubTargets } from '../src/index.js';

describe('inspectGitHubTargets', () => {
  it('normalizes repository references without probing', async () => {
    const inspections = await inspectGitHubTargets([
      {
        id: 'github-oss',
        kind: 'github',
        label: 'GitHub OSS',
        repository: 'homgorn/overkwork-oss',
        readonly: true,
      },
    ]);

    expect(inspections).toHaveLength(1);
    expect(inspections[0].repository).toBe('homgorn/overkwork-oss');
    expect(inspections[0].apiUrl).toBe('https://api.github.com/repos/homgorn/overkwork-oss');
    expect(inspections[0].htmlUrl).toBe('https://github.com/homgorn/overkwork-oss');
    expect(inspections[0].remoteProbe).toBe('disabled');
  });

  it('can probe public repository metadata when enabled', async () => {
    const inspections = await inspectGitHubTargets(
      [
        {
          id: 'github-oss',
          kind: 'github',
          label: 'GitHub OSS',
          repository: 'homgorn/overkwork-oss',
          readonly: true,
        },
      ],
      {
        probe: true,
        fetchImpl: async () =>
          new Response(
            JSON.stringify({
              full_name: 'homgorn/overkwork-oss',
              description: 'Open-source workspace',
              default_branch: 'main',
              language: 'TypeScript',
              stargazers_count: 17,
              forks_count: 3,
              open_issues_count: 1,
              topics: ['mcp', 'kwork', 'wordpress'],
              visibility: 'public',
              archived: false,
              disabled: false,
            }),
            {
              status: 200,
              headers: {
                'content-type': 'application/json',
              },
            },
          ),
      },
    );

    expect(inspections[0].remoteProbe).toBe('ok');
    expect(inspections[0].description).toBe('Open-source workspace');
    expect(inspections[0].defaultBranch).toBe('main');
    expect(inspections[0].language).toBe('TypeScript');
    expect(inspections[0].stars).toBe(17);
    expect(inspections[0].topics).toEqual(['kwork', 'mcp', 'wordpress']);
  });
});
