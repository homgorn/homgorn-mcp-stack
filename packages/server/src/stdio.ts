import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { createPlatformServer } from './server.js';
import { loadPlatformConfig } from './config.js';

export async function runStdioServer(configPath = process.env.MCP_PLATFORM_CONFIG) {
  const config = await loadPlatformConfig(configPath);
  const server = createPlatformServer(config);
  const transport = new StdioServerTransport();

  await server.connect(transport);
}

