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

        const resource = await client.readResource({ uri: 'mcp://platform/blueprint' });
        const resourceText = resource.contents
          .filter((item) => 'text' in item)
          .map((item) => item.text)
          .join('\n');

        expect(resourceText).toContain('Homgorn MCP Stack');
        expect(resourceText).toContain('platform.list_targets');
      } finally {
        await client.close();
        await transport.close();
        await running.stop();
      }
    },
    20000,
  );
});
