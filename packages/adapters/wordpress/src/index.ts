import type { PlatformAdapterConfig } from '../../../core/src/manifest.js';

export type WordPressProbeState = 'disabled' | 'ok' | 'error';

export interface WordPressTargetInspection {
  id: string;
  label: string;
  readonly: boolean;
  siteUrl: string | null;
  wpJsonUrl: string | null;
  remoteProbe: WordPressProbeState;
  home: string | null;
  siteName: string | null;
  description: string | null;
  namespaces: string[];
  routesCount: number | null;
  sampleRoutes: string[];
  error: string | null;
}

export interface InspectWordPressTargetsOptions {
  probe?: boolean;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readString(value: unknown): string | null {
  return typeof value === 'string' && value.trim() !== '' ? value.trim() : null;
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

function normalizeSiteUrl(value: string | undefined): string | null {
  const normalized = readString(value);

  if (!normalized) {
    return null;
  }

  try {
    return new URL(normalized.endsWith('/') ? normalized : `${normalized}/`).toString();
  } catch {
    return null;
  }
}

function buildWpJsonUrl(siteUrl: string): string {
  return new URL('wp-json/', siteUrl).toString();
}

async function probeWordPressIndex(
  siteUrl: string,
  wpJsonUrl: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<Pick<WordPressTargetInspection, 'remoteProbe' | 'siteName' | 'description' | 'home' | 'namespaces' | 'routesCount' | 'sampleRoutes' | 'error'>> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(wpJsonUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    if (!response.ok) {
      return {
        remoteProbe: 'error',
        siteName: null,
        description: null,
        home: siteUrl,
        namespaces: [],
        routesCount: null,
        sampleRoutes: [],
        error: `HTTP ${response.status} ${response.statusText}`.trim(),
      };
    }

    const payload: unknown = await response.json();

    if (!isRecord(payload)) {
      return {
        remoteProbe: 'error',
        siteName: null,
        description: null,
        home: siteUrl,
        namespaces: [],
        routesCount: null,
        sampleRoutes: [],
        error: 'WordPress response was not an object',
      };
    }

    const routes = isRecord(payload.routes) ? Object.keys(payload.routes).sort() : [];

    return {
      remoteProbe: 'ok',
      siteName: readString(payload.name),
      description: readString(payload.description),
      home: readString(payload.home) ?? siteUrl,
      namespaces: readStringArray(payload.namespaces).sort(),
      routesCount: routes.length,
      sampleRoutes: routes.slice(0, 12),
      error: null,
    };
  } catch (error) {
    return {
      remoteProbe: 'error',
      siteName: null,
      description: null,
      home: siteUrl,
      namespaces: [],
      routesCount: null,
      sampleRoutes: [],
      error: error instanceof Error ? error.message : 'WordPress probe failed',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function inspectWordPressTargets(
  adapters: PlatformAdapterConfig[],
  options: InspectWordPressTargetsOptions = {},
): Promise<WordPressTargetInspection[]> {
  const shouldProbe = options.probe ?? false;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 5000;

  return Promise.all(
    adapters.map(async (adapter) => {
      const siteUrl = normalizeSiteUrl(adapter.siteUrl);
      const wpJsonUrl = siteUrl ? buildWpJsonUrl(siteUrl) : null;

      if (!siteUrl || !wpJsonUrl) {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          siteUrl,
          wpJsonUrl,
          remoteProbe: 'error',
          home: siteUrl,
          siteName: null,
          description: null,
          namespaces: [],
          routesCount: null,
          sampleRoutes: [],
          error: 'Missing or invalid siteUrl',
        };
      }

      if (!shouldProbe) {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          siteUrl,
          wpJsonUrl,
          remoteProbe: 'disabled',
          home: siteUrl,
          siteName: null,
          description: null,
          namespaces: [],
          routesCount: null,
          sampleRoutes: [],
          error: null,
        };
      }

      if (typeof fetchImpl !== 'function') {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          siteUrl,
          wpJsonUrl,
          remoteProbe: 'error',
          home: siteUrl,
          siteName: null,
          description: null,
          namespaces: [],
          routesCount: null,
          sampleRoutes: [],
          error: 'Fetch is not available in this runtime',
        };
      }

      const probe = await probeWordPressIndex(siteUrl, wpJsonUrl, fetchImpl, timeoutMs);

      return {
        id: adapter.id,
        label: adapter.label,
        readonly: adapter.readonly !== false,
        siteUrl,
        wpJsonUrl,
        ...probe,
      };
    }),
  );
}

export function formatWordPressTargetInspection(targets: WordPressTargetInspection[]): string {
  return JSON.stringify(
    {
      adapterKind: 'wordpress',
      targets,
    },
    null,
    2,
  );
}
