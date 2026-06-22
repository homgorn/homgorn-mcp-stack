import express from 'express';
import { randomUUID } from 'node:crypto';
import type { Server } from 'node:http';
import { AddressInfo } from 'node:net';
import type { Request, Response } from 'express';
import { createMcpExpressApp } from '@modelcontextprotocol/sdk/server/express.js';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import type { PlatformConfig } from '../../core/src/manifest.js';
import { createPlatformServer, type PlatformServerRuntimeOptions } from './server.js';
import { loadPlatformConfig } from './config.js';

export interface StartStreamableHttpServerOptions extends PlatformServerRuntimeOptions {
  host?: string;
  port?: number;
  path?: string;
}

export interface RunningStreamableHttpServer {
  server: Server;
  url: string;
  stop(): Promise<void>;
}

function sendJsonError(res: Response, statusCode: number, message: string) {
  if (res.headersSent) {
    return;
  }

  res.status(statusCode).json({ error: message });
}

export async function startStreamableHttpServer(
  config: PlatformConfig,
  options: StartStreamableHttpServerOptions = {},
): Promise<RunningStreamableHttpServer> {
  const host = options.host ?? '127.0.0.1';
  const path = options.path ?? '/mcp';
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: () => randomUUID() });
  const serverApp = createPlatformServer(config, options);
  const app = createMcpExpressApp({ host });

  app.use(express.json());

  await serverApp.connect(transport);

  app.all(path, async (req: Request, res: Response) => {
    try {
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Internal server error';
      sendJsonError(res, 500, message);
    }
  });

  app.use((_req: Request, res: Response) => {
    sendJsonError(res, 404, 'Not found');
  });

  const server = await new Promise<Server>((resolve, reject) => {
    let instance: Server;
    instance = app.listen(options.port ?? 0, host, () => resolve(instance));
    instance.on('error', reject);
  });

  const address = server.address();
  if (!address || typeof address === 'string') {
    await transport.close();
    await serverApp.close();
    throw new Error('Failed to determine HTTP server address');
  }

  const port = (address as AddressInfo).port;
  const url = `http://${host}:${port}${path}`;

  return {
    server,
    url,
    async stop() {
      await transport.close();
      await serverApp.close();
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      });
    },
  };
}

export async function runStreamableHttpServer(
  configPath = process.env.MCP_PLATFORM_CONFIG,
  options: StartStreamableHttpServerOptions = {},
): Promise<RunningStreamableHttpServer> {
  const config = await loadPlatformConfig(configPath);
  return startStreamableHttpServer(config, options);
}
