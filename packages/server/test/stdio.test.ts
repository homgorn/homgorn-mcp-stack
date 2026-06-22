import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const repoRoot = resolve(import.meta.dirname, '../../..');

async function createTempConfig() {
  const tempDir = await mkdtemp(join(tmpdir(), 'homgorn-mcp-stack-'));
  const configPath = join(tempDir, `platform-${randomUUID()}.json`);
  await writeFile(
    configPath,
      JSON.stringify(
        {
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
        },
        null,
        2,
    ),
    'utf8',
  );
  return configPath;
}

describe('stdio MCP server', () => {
  it('lists platform and adapter tools from a temp config', async () => {
    const configPath = await createTempConfig();
    const transport = new StdioClientTransport({
      command: process.execPath,
      args: ['--import', 'tsx', resolve(repoRoot, 'packages/server/src/run-stdio.ts')],
      cwd: repoRoot,
      env: {
        MCP_PLATFORM_CONFIG: configPath,
      },
      stderr: 'pipe',
    });

    const client = new Client({ name: 'homgorn-mcp-stack-test', version: '0.1.0' });

    try {
      await client.connect(transport);
      const tools = await client.listTools();
      const toolNames = tools.tools.map((tool) => tool.name);

      expect(toolNames).toContain('platform.list_targets');
      expect(toolNames).toContain('wordpress.describe_site');
      expect(toolNames).toContain('github.describe_repo');
      expect(toolNames).toContain('woocommerce.describe_store');

      const platformResult = await client.callTool({ name: 'platform.list_targets' });
      const platformContent = (platformResult as { content: Array<{ type: 'text'; text: string }> }).content;
      const platformText = platformContent
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');

      expect(platformText).toContain('wordpress-main');
      expect(platformText).toContain('wordpress');
      expect(platformText).toContain('github-oss');
      expect(platformText).toContain('github');
      expect(platformText).toContain('woocommerce-main');
      expect(platformText).toContain('woocommerce');

      const wordpressResult = await client.callTool({ name: 'wordpress.describe_site' });
      const wordpressContent = (wordpressResult as { content: Array<{ type: 'text'; text: string }> }).content;
      const wordpressText = wordpressContent
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');

      expect(wordpressText).toContain('https://example.com');

      const githubResult = await client.callTool({ name: 'github.describe_repo' });
      const githubContent = (githubResult as { content: Array<{ type: 'text'; text: string }> }).content;
      const githubText = githubContent
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');

      expect(githubText).toContain('homgorn/overkwork-oss');
      expect(githubText).toContain('https://api.github.com/repos/homgorn/overkwork-oss');

      const wooResult = await client.callTool({ name: 'woocommerce.describe_store' });
      const wooContent = (wooResult as { content: Array<{ type: string; text: string }> }).content;
      const wooText = wooContent
        .filter((item) => item.type === 'text')
        .map((item) => item.text)
        .join('\n');

      expect(wooText).toContain('woocommerce-main');
      expect(wooText).toContain('wp-json/wc/store');
    } finally {
      await client.close();
      await transport.close();
    }
  }, 15000);
});
