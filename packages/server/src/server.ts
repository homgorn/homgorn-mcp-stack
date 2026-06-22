import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { PlatformAdapterConfig, PlatformConfig, AdapterKind } from '../../core/src/manifest.js';
import { buildPlatformManifest } from '../../core/src/manifest.js';
import { formatGitHubTargetInspection, inspectGitHubTargets } from '../../adapters/github/src/index.js';
import { formatFilesystemTargetInspection, inspectFilesystemTargets } from '../../adapters/filesystem/src/index.js';
import { formatWordPressTargetInspection, inspectWordPressTargets } from '../../adapters/wordpress/src/index.js';

const adapterToolNames: Record<AdapterKind, string> = {
  wordpress: 'wordpress.describe_site',
  github: 'github.describe_repo',
  filesystem: 'filesystem.list_roots',
  playwright: 'playwright.describe_browser',
};

const adapterToolDescriptions: Record<AdapterKind, string> = {
  wordpress: 'Describe configured WordPress targets in read-only mode.',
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

  return server;
}
