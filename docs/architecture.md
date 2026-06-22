# Architecture

Homgorn MCP Stack is split into a compact core and a set of adapter packs.

## Layers

1. `core` - typed config, manifest generation, policy primitives, adapter registry data.
2. `server` - MCP runtime, stdio transport, and Streamable HTTP transport.
3. `adapters` - read-only domain packs for filesystem, WordPress, WooCommerce, GitHub, Playwright, and later browser-capture workflows when they need their own boundary.
4. `safety` - confirmation gates and write-policy evaluation.
5. `evidence` - URL, DOM, screenshot, and selector records.
6. `snapshots` - competitor, portfolio, and price captures.
7. `exporters` - Markdown, JSON, CSV, and WordPress import bundles.
8. `style` - response voice guidance for human-looking drafts.
9. `telegram` - notification planning and previewing.
10. `docs` and `wiki` - durable memory, roadmap, file maps, research notes, and runbooks.

## Operating rules

- Read-only first.
- No adapter should talk directly to the transport layer.
- No transport should know domain rules.
- WordPress and WooCommerce stay on the site/content side, not in the core.
- GitHub stays read-only until a workflow is explicitly designed and confirmed.
- Evidence records should remain source-first and preserve the original URL/selector/file path.
- Snapshots should be exportable without losing source metadata.
- Every adapter should be testable without a browser session or external credentials.
