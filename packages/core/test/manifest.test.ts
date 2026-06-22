import { describe, expect, it } from 'vitest';
import { buildPlatformManifest } from '../src/manifest.js';

describe('buildPlatformManifest', () => {
  it('adds the default platform tool and adapter descriptors', () => {
    const manifest = buildPlatformManifest({
      platformName: 'Homgorn MCP Stack',
      adapters: [
        {
          id: 'wordpress-main',
          kind: 'wordpress',
          label: 'WordPress Main',
          siteUrl: 'https://example.com',
          readonly: true,
        },
        {
          id: 'github-oss',
          kind: 'github',
          label: 'GitHub OSS',
          repository: 'homgorn/overkwork-oss',
          readonly: true,
        },
        {
          id: 'woocommerce-main',
          kind: 'woocommerce',
          label: 'WooCommerce Main',
          siteUrl: 'https://example.com/shop',
          readonly: true,
        },
      ],
    });

    expect(manifest.name).toBe('Homgorn MCP Stack');
    expect(manifest.tools.map((tool) => tool.name)).toContain('platform.list_targets');
    expect(manifest.tools.map((tool) => tool.name)).toContain('wordpress.describe_site');
    expect(manifest.tools.map((tool) => tool.name)).toContain('github.describe_repo');
    expect(manifest.tools.map((tool) => tool.name)).toContain('woocommerce.describe_store');
  });
});
