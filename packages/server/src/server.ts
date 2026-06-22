import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PlatformAdapterConfig, PlatformConfig, AdapterKind } from '../../core/src/manifest.js';
import { buildPlatformManifest } from '../../core/src/manifest.js';
import { formatGitHubTargetInspection, inspectGitHubTargets } from '../../adapters/github/src/index.js';
import { formatFilesystemTargetInspection, inspectFilesystemTargets } from '../../adapters/filesystem/src/index.js';
import { formatWooCommerceTargetInspection, inspectWooCommerceTargets } from '../../adapters/woocommerce/src/index.js';
import { formatWordPressTargetInspection, inspectWordPressTargets } from '../../adapters/wordpress/src/index.js';
import { formatSafetyPolicy } from '../../safety/src/index.js';
import { formatStyleGuide } from '../../style/src/index.js';
import { formatEvidenceCatalog } from '../../evidence/src/index.js';
import { exportSnapshotBundleToCsv, exportSnapshotBundleToJson, exportSnapshotBundleToMarkdown, exportWordPressImportBundleToJson, toWordPressImportBundle } from '../../exporters/src/index.js';
import { createSnapshotBundle, formatSnapshotBundle, summarizeSnapshots } from '../../snapshots/src/index.js';
import { formatTelegramMessage, formatTelegramPreview, planTelegramDispatch } from '../../telegram/src/index.js';

const adapterToolNames: Record<AdapterKind, string> = {
  wordpress: 'wordpress.describe_site',
  woocommerce: 'woocommerce.describe_store',
  github: 'github.describe_repo',
  filesystem: 'filesystem.list_roots',
  playwright: 'playwright.describe_browser',
};

const adapterToolDescriptions: Record<AdapterKind, string> = {
  wordpress: 'Describe configured WordPress targets in read-only mode.',
  woocommerce: 'Describe configured WooCommerce targets in read-only mode.',
  github: 'Describe configured GitHub repositories in read-only mode.',
  filesystem: 'List configured filesystem roots.',
  playwright: 'Describe the configured browser scope.',
};

function uniqueKinds(adapters: PlatformAdapterConfig[]): AdapterKind[] {
  return [...new Set(adapters.map((adapter) => adapter.kind))];
}

function summarizeTargets(config: PlatformConfig) {
  return config.adapters.map((adapter) => ({
    id: adapter.id,
    kind: adapter.kind,
    label: adapter.label,
    readonly: adapter.readonly !== false,
    siteUrl: adapter.siteUrl ?? null,
    repository: adapter.repository ?? null,
    roots: adapter.roots ?? [],
  }));
}

function summarizeAdaptersByKind(config: PlatformConfig, kind: AdapterKind) {
  return config.adapters
    .filter((adapter) => adapter.kind === kind)
    .map((adapter) => ({
      id: adapter.id,
      label: adapter.label,
      readonly: adapter.readonly !== false,
      siteUrl: adapter.siteUrl ?? null,
      repository: adapter.repository ?? null,
      roots: adapter.roots ?? [],
    }));
}

export interface PlatformServerRuntimeOptions {
  remoteProbe?: boolean;
  fetchImpl?: typeof fetch;
}

export function createPlatformServer(config: PlatformConfig, options: PlatformServerRuntimeOptions = {}) {
  const manifest = buildPlatformManifest(config);
  const remoteProbe = options.remoteProbe ?? false;
  const fetchImpl = options.fetchImpl ?? globalThis.fetch;
  const server = new McpServer({
    name: manifest.name,
    version: '0.1.0',
  });

  server.registerTool(
    'platform.list_targets',
    {
      description: 'List configured targets and their adapter kinds.',
    },
    async () => ({
      content: [
        {
          type: 'text',
          text: JSON.stringify(
            {
              platformName: config.platformName,
              targets: summarizeTargets(config),
            },
            null,
            2,
          ),
        },
      ],
    }),
  );

  for (const kind of uniqueKinds(config.adapters)) {
    if (kind === 'filesystem') {
      server.registerTool(
        adapterToolNames[kind],
        {
          description: adapterToolDescriptions[kind],
        },
        async () => ({
          content: [
            {
              type: 'text',
              text: formatFilesystemTargetInspection(await inspectFilesystemTargets(config.adapters.filter((adapter) => adapter.kind === 'filesystem'))),
            },
          ],
        }),
      );
      continue;
    }

    if (kind === 'wordpress') {
      server.registerTool(
        adapterToolNames[kind],
        {
          description: adapterToolDescriptions[kind],
        },
        async () => ({
          content: [
            {
              type: 'text',
              text: formatWordPressTargetInspection(
                await inspectWordPressTargets(config.adapters.filter((adapter) => adapter.kind === 'wordpress'), {
                  probe: remoteProbe,
                  fetchImpl: remoteProbe ? fetchImpl : undefined,
                }),
              ),
            },
          ],
        }),
      );
      continue;
    }

    if (kind === 'woocommerce') {
      server.registerTool(
        adapterToolNames[kind],
        {
          description: adapterToolDescriptions[kind],
        },
        async () => ({
          content: [
            {
              type: 'text',
              text: formatWooCommerceTargetInspection(
                await inspectWooCommerceTargets(config.adapters.filter((adapter) => adapter.kind === 'woocommerce'), {
                  probe: remoteProbe,
                  fetchImpl: remoteProbe ? fetchImpl : undefined,
                }),
              ),
            },
          ],
        }),
      );
      continue;
    }

    if (kind === 'github') {
      server.registerTool(
        adapterToolNames[kind],
        {
          description: adapterToolDescriptions[kind],
        },
        async () => ({
          content: [
            {
              type: 'text',
              text: formatGitHubTargetInspection(
                await inspectGitHubTargets(config.adapters.filter((adapter) => adapter.kind === 'github'), {
                  probe: remoteProbe,
                  fetchImpl: remoteProbe ? fetchImpl : undefined,
                }),
              ),
            },
          ],
        }),
      );
      continue;
    }

    server.registerTool(
      adapterToolNames[kind],
      {
        description: adapterToolDescriptions[kind],
      },
      async () => ({
        content: [
          {
            type: 'text',
            text: JSON.stringify(
              {
                adapterKind: kind,
                targets: summarizeAdaptersByKind(config, kind),
              },
              null,
              2,
            ),
          },
        ],
      }),
    );
  }

  server.registerResource(
    'platform.blueprint',
    'mcp://platform/blueprint',
    {
      description: 'Canonical platform manifest for this process.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: JSON.stringify(manifest, null, 2),
        },
      ],
    }),
  );

  server.registerResource(
    'platform.safety_policy',
    'mcp://platform/safety',
    {
      description: 'Resolved read-only policy for this platform process.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: formatSafetyPolicy(config),
        },
      ],
    }),
  );

  server.registerResource(
    'platform.style_guide',
    'mcp://platform/style',
    {
      description: 'Resolved response style guide for this platform process.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: formatStyleGuide(config),
        },
      ],
    }),
  );

  server.registerResource(
    'platform.evidence_schema',
    'mcp://platform/evidence',
    {
      description: 'Canonical evidence schema for URL, DOM, screenshot, and selector records.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: formatEvidenceCatalog([]),
        },
      ],
    }),
  );

  const sampleSnapshots = createSnapshotBundle(config.platformName, []);

  server.registerResource(
    'platform.snapshot_schema',
    'mcp://platform/snapshots',
    {
      description: 'Canonical snapshot schema for competitor, portfolio, and price records.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: formatSnapshotBundle(sampleSnapshots),
        },
      ],
    }),
  );

  server.registerResource(
    'platform.export_formats',
    'mcp://platform/exports',
    {
      description: 'Export formats for Markdown, JSON, CSV, and WordPress import bundles.',
      mimeType: 'application/json',
    },
    async (uri) => ({
      contents: [
        {
          uri: uri.toString(),
          mimeType: 'application/json',
          text: JSON.stringify(
            {
              markdown: exportSnapshotBundleToMarkdown(sampleSnapshots),
              json: exportSnapshotBundleToJson(sampleSnapshots),
              csv: exportSnapshotBundleToCsv(sampleSnapshots),
              wordpressImport: exportWordPressImportBundleToJson(toWordPressImportBundle(sampleSnapshots)),
            },
            null,
            2,
          ),
        },
      ],
    }),
  );

  server.registerTool(
    'telegram.preview_notification',
    {
      description: 'Preview a Telegram notification without sending it.',
    },
    async () => ({
      content: [
        {
          type: 'text',
          text: formatTelegramPreview(
            config,
            formatTelegramMessage(
              `${config.platformName} status`,
              'Preview notification generated from the Homgorn MCP Stack.',
              config.telegram?.chatId ?? null,
            ),
          ),
        },
        {
          type: 'text',
          text: JSON.stringify(planTelegramDispatch(config, formatTelegramMessage('Preview', 'Preview only')), null, 2),
        },
      ],
    }),
  );

  return server;
}
