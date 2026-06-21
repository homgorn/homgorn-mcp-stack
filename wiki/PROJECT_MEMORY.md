# Project Memory

## Working assumptions

- Read-only behavior is the default.
- Core logic should not depend on browser sessions.
- Adapter code should stay separate from transport code.
- WordPress and WooCommerce should live in a site/content layer, not in core.
- GitHub should stay read-only until a concrete workflow demands writes.

## Near-term goals

- Keep the repository publishable as `homgorn-mcp-stack`.
- Keep a live file and docs index.
- Add adapter packs one at a time, each with tests.
- Use stateful Streamable HTTP as the remote entrypoint.
- Use the filesystem adapter as the first real index layer for local roots and project mirrors.
- Add WordPress, GitHub, exporter, and Telegram layers next.
