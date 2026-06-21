import { describe, expect, it } from 'vitest';
import { buildPlatformManifest } from '../src/manifest.js';

describe('buildPlatformManifest', () => {
  it('adds the default platform tool and adapter descriptors', () => {
    const manifest = buildPlatformManifest({
      platformName: 'Homgorn MCP Platform',
      adapters: [
        {
          id: 'wordpress-main',
          kind: 'wordpress',
          label: 'WordPress Main',
          siteUrl: 'https://example.com',
          readonly: true,
        },
      ],
    });

    expect(manifest.name).toBe('Homgorn MCP Platform');
    expect(manifest.tools.map((tool) => tool.name)).toContain('platform.list_targets');
    expect(manifest.tools.map((tool) => tool.name)).toContain('wordpress.describe_site');
  });
});
