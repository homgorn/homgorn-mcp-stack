# File Index

## Root

- `README.md` - project overview and bilingual onboarding
- `LICENSE` - MIT license for the open-source stack
- `package.json` - workspace and scripts
- `package-lock.json` - locked dependency graph
- `tsconfig.json` - TypeScript compiler settings
- `vitest.config.ts` - test runner config

## Config

- `config/example.platform.json` - sanitized example platform config

## Docs

- `docs/architecture.md` - runtime and layer boundaries
- `docs/roadmap.md` - delivery phases
- `docs/superpowers/plans/2026-06-21-mcp-platform-baseline.md` - historical execution plan

## Wiki

- `wiki/PROJECT_MEMORY.md` - active assumptions
- `wiki/RESEARCH.md` - research notes
- `wiki/ROADMAP.md` - short roadmap
- `wiki/TODO.md` - near-term checklist

## Packages

- `packages/core/src/manifest.ts` - manifest builder
- `packages/core/src/index.ts` - core exports
- `packages/core/test/manifest.test.ts` - manifest test
- `packages/server/src/config.ts` - platform config loader
- `packages/server/src/server.ts` - MCP server factory
- `packages/server/src/stdio.ts` - stdio runtime helper
- `packages/server/src/http.ts` - streamable HTTP runtime helper
- `packages/server/src/run-stdio.ts` - stdio entrypoint
- `packages/server/src/run-http.ts` - HTTP entrypoint
- `packages/server/src/index.ts` - server exports
- `packages/server/test/stdio.test.ts` - stdio integration test
- `packages/server/test/http.test.ts` - streamable HTTP integration test
- `packages/adapters/filesystem/src/index.ts` - filesystem inspection helpers
- `packages/adapters/filesystem/test/inspect.test.ts` - filesystem inspection test
- `packages/adapters/wordpress/src/index.ts` - WordPress inspection helpers
- `packages/adapters/wordpress/test/inspect.test.ts` - WordPress inspection test
- `packages/adapters/github/src/index.ts` - GitHub inspection helpers
- `packages/adapters/github/test/inspect.test.ts` - GitHub inspection test
- `packages/adapters/woocommerce/src/index.ts` - WooCommerce inspection helpers
- `packages/adapters/woocommerce/test/inspect.test.ts` - WooCommerce inspection test
- `packages/safety/src/index.ts` - read-only policy helpers
- `packages/safety/test/policy.test.ts` - safety policy test
- `packages/evidence/src/index.ts` - evidence record helpers
- `packages/evidence/test/index.test.ts` - evidence schema test
- `packages/snapshots/src/index.ts` - snapshot bundle helpers
- `packages/snapshots/test/index.test.ts` - snapshot bundle test
- `packages/exporters/src/index.ts` - markdown/json/csv import exporters
- `packages/exporters/test/index.test.ts` - exporters test
- `packages/style/src/index.ts` - style guide helpers
- `packages/style/test/index.test.ts` - style guide test
- `packages/telegram/src/index.ts` - Telegram planning helpers
- `packages/telegram/test/index.test.ts` - Telegram planning test
