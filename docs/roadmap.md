# Roadmap

## Phase 1

- repo scaffold
- config model
- manifest generation
- stdio MCP server
- stateful Streamable HTTP transport
- filesystem adapter pack
- local tests
- wiki/index cleanup

## Phase 2

- WordPress adapter pack
- GitHub adapter pack
- WooCommerce adapter pack
- safety layer and confirmation gates
- evidence layer for URL, DOM, screenshots, and selectors
- snapshots layer for competitors, portfolio, and prices
- Markdown, JSON, and CSV exporters
- WordPress import bundle exporter
- style layer for human-readable drafts
- Telegram notifications

## Phase 3

- Playwright read-only browser pack
- scheduled monitoring and alerts
- registry publishing flow
- import pipelines for WordPress and portfolio data

## Notes

- Streamable HTTP is implemented as a stateful transport with session IDs.
- The transport must stay alive across requests; stateless mode is only safe for one-off handlers.
- The filesystem adapter pack is implemented and used by the server for read-only root inspection.
- The WordPress, WooCommerce, and GitHub packs are implemented as read-only inspectors with optional live probing behind an explicit runtime flag.
- Safety, evidence, snapshots, exporters, style, and Telegram planning layers are implemented as pure helpers and server resources.
