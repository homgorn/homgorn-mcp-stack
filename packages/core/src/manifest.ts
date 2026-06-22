export type AdapterKind = 'wordpress' | 'woocommerce' | 'github' | 'filesystem' | 'playwright';

export interface SafetyPolicy {
  readOnlyByDefault: boolean;
  allowWrites: boolean;
  requireConfirmationForWrites: boolean;
}

export interface TelegramNotifierConfig {
  enabled?: boolean;
  botToken?: string;
  chatId?: string;
}

export interface StyleConfig {
  language?: string;
  tone?: string;
  audience?: string;
  principles?: string[];
}

export interface EvidenceConfig {
  root?: string;
  includeDom?: boolean;
  includeScreenshots?: boolean;
  includeSelectors?: boolean;
}

export interface SnapshotConfig {
  root?: string;
  formats?: Array<'md' | 'json' | 'csv'>;
}

export interface ExporterConfig {
  root?: string;
  wordpressImportFormat?: string;
}

export interface WooCommerceConfig {
  enabled?: boolean;
  probeStoreApi?: boolean;
}

export interface PlatformAdapterConfig {
  id: string;
  kind: AdapterKind;
  label: string;
  readonly?: boolean;
  siteUrl?: string;
  repository?: string;
  roots?: string[];
}

export interface PlatformConfig {
  platformName: string;
  defaultTransport?: 'stdio' | 'http';
  policy?: SafetyPolicy;
  telegram?: TelegramNotifierConfig;
  style?: StyleConfig;
  evidence?: EvidenceConfig;
  snapshots?: SnapshotConfig;
  exporters?: ExporterConfig;
  woocommerce?: WooCommerceConfig;
  adapters: PlatformAdapterConfig[];
}

export interface ManifestTool {
  name: string;
  description: string;
}

export interface PlatformManifest {
  name: string;
  tools: ManifestTool[];
}

const adapterToolNameByKind: Record<AdapterKind, string> = {
  wordpress: 'wordpress.describe_site',
  woocommerce: 'woocommerce.describe_store',
  github: 'github.describe_repo',
  filesystem: 'filesystem.list_roots',
  playwright: 'playwright.describe_browser',
};

const adapterToolDescriptionByKind: Record<AdapterKind, string> = {
  wordpress: 'Describe a WordPress target in read-only mode.',
  woocommerce: 'Describe a WooCommerce target in read-only mode.',
  github: 'Describe a GitHub repository in read-only mode.',
  filesystem: 'List configured filesystem roots.',
  playwright: 'Describe the browser profile and allowed automation scope.',
};

export function buildPlatformManifest(config: PlatformConfig): PlatformManifest {
  const seenKinds = new Set<AdapterKind>();
  const adapterKinds = config.adapters.filter((adapter) => {
    if (seenKinds.has(adapter.kind)) {
      return false;
    }
    seenKinds.add(adapter.kind);
    return true;
  });

  return {
    name: config.platformName,
    tools: [
      {
        name: 'platform.list_targets',
        description: 'List configured targets and their adapter kinds.',
      },
      ...adapterKinds.map((adapter) => ({
        name: adapterToolNameByKind[adapter.kind],
        description: adapterToolDescriptionByKind[adapter.kind],
      })),
    ],
  };
}
