#!/usr/bin/env node
import { runStreamableHttpServer } from './http.js';

function parseBooleanEnv(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
}

async function main() {
  const host = process.env.MCP_PLATFORM_HTTP_HOST ?? '127.0.0.1';
  const port = Number(process.env.MCP_PLATFORM_HTTP_PORT ?? '8787');
  const path = process.env.MCP_PLATFORM_HTTP_PATH ?? '/mcp';
  const remoteProbe = parseBooleanEnv(process.env.MCP_PLATFORM_REMOTE_PROBE);

  const running = await runStreamableHttpServer(undefined, {
    host,
    port: Number.isFinite(port) ? port : 8787,
    path,
    remoteProbe,
  });

  console.log(`[homgorn-mcp-stack] streamable HTTP server listening at ${running.url}`);

  const shutdown = async () => {
    await running.stop();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

main().catch((error) => {
  console.error('[homgorn-mcp-stack] HTTP server failed:', error);
  process.exit(1);
});
