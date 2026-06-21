# mcp-platform

Open-source MCP platform for local-first automation, read-only discovery, and adapter-based expansion.

## What lives here

- `packages/core` - config, manifest, registry, and policy primitives
- `packages/server` - MCP server runtime and transport wiring
- `packages/cli` - local commands for validate, run, and inspect
- `packages/adapters/*` - workspace adapters for WordPress, GitHub, filesystem, and Playwright
- `docs/` - architecture, roadmap, and implementation plans
- `wiki/` - durable local memory, indexes, and research notes

## Safety rules

- Default to read-only behavior.
- Do not add write actions until they are explicit, tested, and gated.
- Keep local indexes current so the repo can be resumed without context loss.

