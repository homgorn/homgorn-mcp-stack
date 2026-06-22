import type { PlatformAdapterConfig } from '../../../core/src/manifest.js';

export type GitHubProbeState = 'disabled' | 'ok' | 'error';

export interface GitHubTargetInspection {
  id: string;
  label: string;
  readonly: boolean;
  repository: string | null;
  owner: string | null;
  name: string | null;
  fullName: string | null;
  apiUrl: string | null;
  htmlUrl: string | null;
  remoteProbe: GitHubProbeState;
  description: string | null;
  defaultBranch: string | null;
  language: string | null;
  stars: number | null;
  forks: number | null;
  openIssues: number | null;
  topics: string[];
  visibility: string | null;
  archived: boolean | null;
  disabled: boolean | null;
  error: string | null;
}

export interface InspectGitHubTargetsOptions {
  probe?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

interface NormalizedRepositoryReference {
  repository: string;
  owner: string;
  name: string;
  fullName: string;
  apiUrl: string;
  htmlUrl: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
}

function readNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function readStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value.flatMap((item) => {
    const normalized = readString(item);
    return normalized ? [normalized] : [];
  });
}

function stripGitSuffix(value: string): string {
  return value.replace(/\.git$/i, '');
}

function normalizeRepositoryReference(repository: string | undefined): NormalizedRepositoryReference | null {
  const normalized = readString(repository);

  if (!normalized) {
    return null;
  }

  if (/^https?:\/\//i.test(normalized)) {
    try {
      const url = new URL(normalized);
      const segments = url.pathname.split('/').filter(Boolean);

      if (segments.length < 2) {
        return null;
      }

      const owner = segments[0];
      const name = stripGitSuffix(segments[1]);
      const fullName = `${owner}/${name}`;

      return {
        repository: fullName,
        owner,
        name,
        fullName,
        apiUrl: `https://api.github.com/repos/${owner}/${name}`,
        htmlUrl: `https://github.com/${owner}/${name}`,
      };
    } catch {
      return null;
    }
  }

  const [owner, repo, ...rest] = normalized.split('/').filter(Boolean);

  if (!owner || !repo || rest.length > 0) {
    return null;
  }

  const name = stripGitSuffix(repo);
  const fullName = `${owner}/${name}`;

  return {
    repository: fullName,
    owner,
    name,
    fullName,
    apiUrl: `https://api.github.com/repos/${owner}/${name}`,
    htmlUrl: `https://github.com/${owner}/${name}`,
  };
}

async function probeGitHubRepository(
  apiUrl: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<Pick<GitHubTargetInspection, 'remoteProbe' | 'description' | 'defaultBranch' | 'language' | 'stars' | 'forks' | 'openIssues' | 'topics' | 'visibility' | 'archived' | 'disabled' | 'error'>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(apiUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'application/vnd.github+json',
      },
    });

    if (!response.ok) {
      return {
        remoteProbe: 'error',
        description: null,
        defaultBranch: null,
        language: null,
        stars: null,
        forks: null,
        openIssues: null,
        topics: [],
        visibility: null,
        archived: null,
        disabled: null,
        error: `HTTP ${response.status} ${response.statusText}`.trim(),
      };
    }

    const payload: unknown = await response.json();

    if (!isRecord(payload)) {
      return {
        remoteProbe: 'error',
        description: null,
        defaultBranch: null,
        language: null,
        stars: null,
        forks: null,
        openIssues: null,
        topics: [],
        visibility: null,
        archived: null,
        disabled: null,
        error: 'GitHub response was not an object',
      };
    }

    const topicsFromPayload =
      readStringArray(payload.topics).length > 0
        ? readStringArray(payload.topics)
        : isRecord(payload.repositoryTopics)
          ? readStringArray(payload.repositoryTopics.names)
          : [];

    return {
      remoteProbe: 'ok',
      description: readString(payload.description),
      defaultBranch: readString(payload.default_branch),
      language: readString(payload.language),
      stars: readNumber(payload.stargazers_count),
      forks: readNumber(payload.forks_count),
      openIssues: readNumber(payload.open_issues_count),
      topics: topicsFromPayload.sort(),
      visibility:
        readString(payload.visibility) ??
        (typeof payload.private === 'boolean' ? (payload.private ? 'private' : 'public') : null),
      archived: typeof payload.archived === 'boolean' ? payload.archived : null,
      disabled: typeof payload.disabled === 'boolean' ? payload.disabled : null,
      error: null,
    };
  } catch (error) {
    return {
      remoteProbe: 'error',
      description: null,
      defaultBranch: null,
      language: null,
      stars: null,
      forks: null,
      openIssues: null,
      topics: [],
      visibility: null,
      archived: null,
      disabled: null,
      error: error instanceof Error ? error.message : 'GitHub probe failed',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function inspectGitHubTargets(
  adapters: PlatformAdapterConfig[],
  options: InspectGitHubTargetsOptions = {},
): Promise<GitHubTargetInspection[]> {
  const shouldProbe = options.probe ?? false;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 5000;

  return Promise.all(
    adapters.map(async (adapter) => {
      const repository = normalizeRepositoryReference(adapter.repository);

      if (!repository) {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          repository: readString(adapter.repository),
          owner: null,
          name: null,
          fullName: null,
          apiUrl: null,
          htmlUrl: null,
          remoteProbe: 'error',
          description: null,
          defaultBranch: null,
          language: null,
          stars: null,
          forks: null,
          openIssues: null,
          topics: [],
          visibility: null,
          archived: null,
          disabled: null,
          error: 'Missing or invalid repository reference',
        };
      }

      if (!shouldProbe) {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          ...repository,
          remoteProbe: 'disabled',
          description: null,
          defaultBranch: null,
          language: null,
          stars: null,
          forks: null,
          openIssues: null,
          topics: [],
          visibility: null,
          archived: null,
          disabled: null,
          error: null,
        };
      }

      if (typeof fetchImpl !== 'function') {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          ...repository,
          remoteProbe: 'error',
          description: null,
          defaultBranch: null,
          language: null,
          stars: null,
          forks: null,
          openIssues: null,
          topics: [],
          visibility: null,
          archived: null,
          disabled: null,
          error: 'Fetch is not available in this runtime',
        };
      }

      const probe = await probeGitHubRepository(repository.apiUrl, fetchImpl, timeoutMs);

      return {
        id: adapter.id,
        label: adapter.label,
        readonly: adapter.readonly !== false,
        ...repository,
        ...probe,
      };
    }),
  );
}

export function formatGitHubTargetInspection(targets: GitHubTargetInspection[]): string {
  return JSON.stringify(
    {
      adapterKind: 'github',
      targets,
    },
    null,
    2,
  );
}
