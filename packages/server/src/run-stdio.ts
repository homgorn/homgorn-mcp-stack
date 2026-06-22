#!/usr/bin/env node
import { runStdioServer } from './stdio.js';

function parseBooleanEnv(value: string | undefined): boolean {
  const normalized = value?.trim().toLowerCase();
  return normalized === '1' || normalized === 'true' || normalized === 'yes' || normalized === 'on';
}

runStdioServer(undefined, {
  remoteProbe: parseBooleanEnv(process.env.MCP_PLATFORM_REMOTE_PROBE),
}).catch((error) => {
  console.error('[homgorn-mcp-stack] stdio server failed:', error);
  process.exit(1);
});
