# File Index

## Root

- `README.md` - project overview and safety notes
- `package.json` - workspace and scripts
- `package-lock.json` - locked dependency graph
- `tsconfig.json` - TypeScript compiler settings
- `vitest.config.ts` - test runner config

## Config

- `config/example.platform.json` - example platform config

## Docs

- `docs/architecture.md` - runtime and layer boundaries
- `docs/roadmap.md` - delivery phases
- `docs/superpowers/plans/2026-06-21-mcp-platform-baseline.md` - execution plan

## Wiki

- `wiki/PROJECT_MEMORY.md` - active assumptions
- `wiki/RESEARCH.md` - research notes

## Packages

- `packages/core/src/manifest.ts` - manifest builder
- `packages/core/src/index.ts` - core exports
- `packages/core/test/manifest.test.ts` - manifest test
- `packages/server/src/config.ts` - platform config loader
- `packages/server/src/server.ts` - MCP server factory
- `packages/server/src/stdio.ts` - stdio runtime helper
- `packages/server/src/run-stdio.ts` - stdio entrypoint
- `packages/server/src/index.ts` - server exports
- `packages/server/test/stdio.test.ts` - stdio integration test
