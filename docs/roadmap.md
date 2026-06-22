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
- Markdown, JSON, and CSV exporters
- read-only competitor snapshots
- Telegram notifications

## Phase 3

- WooCommerce-specific workflows under the WordPress layer
- Playwright read-only browser pack
- scheduled monitoring and alerts
- registry publishing flow
- import pipelines for WordPress and portfolio data

## Notes

- Streamable HTTP is implemented as a stateful transport with session IDs.
- The transport must stay alive across requests; stateless mode is only safe for one-off handlers.
- The filesystem adapter pack is implemented and used by the server for read-only root inspection.
- The WordPress and GitHub packs are implemented as read-only inspectors with optional live probing behind an explicit runtime flag.
- WooCommerce is best treated as a commerce-focused extension of the WordPress layer unless a separate boundary becomes necessary.
