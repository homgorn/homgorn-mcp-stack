# Architecture

Homgorn MCP Stack is split into a compact core and a set of adapter packs.

## Layers

1. `core` - typed config, manifest generation, policy primitives, adapter registry data.
2. `server` - MCP runtime, stdio transport, and Streamable HTTP transport.
3. `adapters` - read-only domain packs for filesystem, WordPress, GitHub, Playwright, and later WooCommerce-specific workflows when they need their own boundary.
4. `docs` and `wiki` - durable memory, roadmap, file maps, research notes, and runbooks.
5. `exporters` and `notifications` - future layers for Markdown, JSON, CSV output and Telegram delivery.

## Operating rules

- Read-only first.
- No adapter should talk directly to the transport layer.
- No transport should know domain rules.
- WordPress and WooCommerce stay on the site/content side, not in the core.
- GitHub stays read-only until a workflow is explicitly designed and confirmed.
- Every adapter should be testable without a browser session or external credentials.
