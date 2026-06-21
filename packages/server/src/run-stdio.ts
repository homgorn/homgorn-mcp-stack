#!/usr/bin/env node
import { runStdioServer } from './stdio.js';

runStdioServer().catch((error) => {
  console.error('[homgorn-mcp-stack] stdio server failed:', error);
  process.exit(1);
});
