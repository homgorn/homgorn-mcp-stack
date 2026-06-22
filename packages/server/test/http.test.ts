import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { runStreamableHttpServer } from '../src/http.js';

async function createTempConfig() {
  const tempDir = await mkdtemp(join(tmpdir(), 'homgorn-mcp-stack-http-'));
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
              id: 'filesystem-local',
              kind: 'filesystem',
              label: 'Local Workspace',
              roots: ['C:\\\\workspace\\\\kwork'],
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

describe('streamable HTTP MCP server', () => {
  it(
    'serves tools and resources over HTTP',
    async () => {
      const configPath = await createTempConfig();
      const running = await runStreamableHttpServer(configPath, {
        host: '127.0.0.1',
        port: 0,
      });

      const client = new Client({ name: 'homgorn-mcp-stack-test', version: '0.1.0' });
      const transport = new StreamableHTTPClientTransport(new URL(running.url), {
        requestInit: {
          headers: {
            Accept: 'application/json, text/event-stream',
          },
        },
      });

      try {
        await client.connect(transport);

        const tools = await client.listTools();
        const toolNames = tools.tools.map((tool) => tool.name);
        expect(toolNames).toContain('platform.list_targets');
        expect(toolNames).toContain('filesystem.list_roots');
        expect(toolNames).toContain('github.describe_repo');
        expect(toolNames).toContain('woocommerce.describe_store');

        const resource = await client.readResource({ uri: 'mcp://platform/blueprint' });
        const resourceText = resource.contents
          .filter((item) => 'text' in item)
          .map((item) => item.text)
          .join('\n');

        expect(resourceText).toContain('Homgorn MCP Stack');
        expect(resourceText).toContain('platform.list_targets');

        const safetyResource = await client.readResource({ uri: 'mcp://platform/safety' });
        const safetyText = safetyResource.contents
          .filter((item) => 'text' in item)
          .map((item) => item.text)
          .join('\n');

        expect(safetyText).toContain('readOnlyByDefault');

        const styleResource = await client.readResource({ uri: 'mcp://platform/style' });
        const styleText = styleResource.contents
          .filter((item) => 'text' in item)
          .map((item) => item.text)
          .join('\n');

        expect(styleText).toContain('forbiddenPatterns');

        const exportResource = await client.readResource({ uri: 'mcp://platform/exports' });
        const exportText = exportResource.contents
          .filter((item) => 'text' in item)
          .map((item) => item.text)
          .join('\n');

        expect(exportText).toContain('wordpressImport');

        const telegramResult = await client.callTool({ name: 'telegram.preview_notification' });
        const telegramContent = (telegramResult as { content: Array<{ type: 'text'; text: string }> }).content;
        const telegramText = telegramContent
          .filter((item) => item.type === 'text')
          .map((item) => item.text)
          .join('\n');

        expect(telegramText).toContain('Telegram');

        const githubResult = await client.callTool({ name: 'github.describe_repo' });
        const githubContent = (githubResult as { content: Array<{ type: 'text'; text: string }> }).content;
        const githubText = githubContent
          .filter((item) => item.type === 'text')
          .map((item) => item.text)
          .join('\n');

        expect(githubText).toContain('api.github.com/repos/homgorn/overkwork-oss');

        const wooResult = await client.callTool({ name: 'woocommerce.describe_store' });
        const wooContent = (wooResult as { content: Array<{ type: string; text: string }> }).content;
        const wooText = wooContent
          .filter((item) => item.type === 'text')
          .map((item) => item.text)
          .join('\n');

        expect(wooText).toContain('woocommerce-main');
      } finally {
        await client.close();
        await transport.close();
        await running.stop();
      }
    },
    20000,
  );
});
