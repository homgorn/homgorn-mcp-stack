#!/usr/bin/env node
import { runStdioServer } from './stdio.js';

runStdioServer().catch((error) => {
  console.error('[mcp-platform] stdio server failed:', error);
  process.exit(1);
});
