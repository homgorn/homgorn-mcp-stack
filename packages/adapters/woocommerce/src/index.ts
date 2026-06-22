import type { PlatformAdapterConfig } from '../../../core/src/manifest.js';

export type WooCommerceProbeState = 'disabled' | 'ok' | 'error';

export interface WooCommerceTargetInspection {
  id: string;
  label: string;
  readonly: boolean;
  siteUrl: string | null;
  wpJsonUrl: string | null;
  storeApiUrl: string | null;
  restApiUrl: string | null;
  remoteProbe: WooCommerceProbeState;
  siteName: string | null;
  description: string | null;
  storeApiStatus: number | null;
  restApiStatus: number | null;
  storeApiKeys: string[];
  restApiKeys: string[];
  error: string | null;
}

export interface InspectWooCommerceTargetsOptions {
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

function buildApiUrl(siteUrl: string, suffix: string): string {
  return new URL(suffix, siteUrl).toString();
}

async function probeJsonEndpoint(
  endpointUrl: string,
  fetchImpl: typeof fetch,
  timeoutMs: number,
): Promise<{ status: number | null; keys: string[]; error: string | null }> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetchImpl(endpointUrl, {
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
      },
    });

    const status = response.status;

    if (!response.ok) {
      return {
        status,
        keys: [],
        error: `HTTP ${response.status} ${response.statusText}`.trim(),
      };
    }

    const payload: unknown = await response.json();

    if (!isRecord(payload)) {
      return {
        status,
        keys: [],
        error: 'WooCommerce response was not an object',
      };
    }

    return {
      status,
      keys: Object.keys(payload).sort(),
      error: null,
    };
  } catch (error) {
    return {
      status: null,
      keys: [],
      error: error instanceof Error ? error.message : 'WooCommerce probe failed',
    };
  } finally {
    clearTimeout(timeout);
  }
}

export async function inspectWooCommerceTargets(
  adapters: PlatformAdapterConfig[],
  options: InspectWooCommerceTargetsOptions = {},
): Promise<WooCommerceTargetInspection[]> {
  const shouldProbe = options.probe ?? false;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const timeoutMs = options.timeoutMs ?? 5000;

  return Promise.all(
    adapters.map(async (adapter) => {
      const siteUrl = normalizeSiteUrl(adapter.siteUrl);
      const wpJsonUrl = siteUrl ? buildApiUrl(siteUrl, 'wp-json/') : null;
      const storeApiUrl = siteUrl ? buildApiUrl(siteUrl, 'wp-json/wc/store/') : null;
      const restApiUrl = siteUrl ? buildApiUrl(siteUrl, 'wp-json/wc/v3/') : null;

      if (!siteUrl || !wpJsonUrl || !storeApiUrl || !restApiUrl) {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          siteUrl,
          wpJsonUrl,
          storeApiUrl,
          restApiUrl,
          remoteProbe: 'error',
          siteName: null,
          description: null,
          storeApiStatus: null,
          restApiStatus: null,
          storeApiKeys: [],
          restApiKeys: [],
          error: 'Missing or invalid siteUrl',
        };
      }

      if (!shouldProbe || typeof fetchImpl !== 'function') {
        return {
          id: adapter.id,
          label: adapter.label,
          readonly: adapter.readonly !== false,
          siteUrl,
          wpJsonUrl,
          storeApiUrl,
          restApiUrl,
          remoteProbe: shouldProbe ? 'error' : 'disabled',
          siteName: null,
          description: null,
          storeApiStatus: null,
          restApiStatus: null,
          storeApiKeys: [],
          restApiKeys: [],
          error: shouldProbe ? 'Fetch is not available in this runtime' : null,
        };
      }

      const siteProbe = await probeJsonEndpoint(wpJsonUrl, fetchImpl, timeoutMs);
      const storeProbe = await probeJsonEndpoint(storeApiUrl, fetchImpl, timeoutMs);
      const restProbe = await probeJsonEndpoint(restApiUrl, fetchImpl, timeoutMs);

      return {
        id: adapter.id,
        label: adapter.label,
        readonly: adapter.readonly !== false,
        siteUrl,
        wpJsonUrl,
        storeApiUrl,
        restApiUrl,
        remoteProbe: siteProbe.error || storeProbe.error || restProbe.error ? 'error' : 'ok',
        siteName: null,
        description: null,
        storeApiStatus: storeProbe.status,
        restApiStatus: restProbe.status,
        storeApiKeys: storeProbe.keys,
        restApiKeys: restProbe.keys,
        error: siteProbe.error ?? storeProbe.error ?? restProbe.error,
      };
    }),
  );
}

export function formatWooCommerceTargetInspection(targets: WooCommerceTargetInspection[]): string {
  return JSON.stringify(
    {
      adapterKind: 'woocommerce',
      targets,
    },
    null,
    2,
  );
}
