# Project Memory

## Working assumptions

- Read-only behavior is the default.
- Core logic should not depend on browser sessions.
- Adapter code should stay separate from transport code.
- WordPress and WooCommerce should live in a site/content layer, not in core.
- GitHub should stay read-only until a concrete workflow demands writes.
- Safety policy gates should live alongside the config contract and default to read-only.
- Evidence, snapshots, exporters, style, and Telegram planning are helper layers, not direct write surfaces.

## Near-term goals

- Keep the repository publishable as `homgorn-mcp-stack`.
- Keep a live file and docs index.
- Keep adapter packs isolated and testable one by one.
- Use stateful Streamable HTTP as the remote entrypoint.
- Use the filesystem adapter as the first real index layer for local roots and project mirrors.
- Keep WordPress and GitHub read-only inspectors available behind explicit runtime probing.
- Keep WooCommerce read-only and layered on top of WordPress semantics.
- Add exporters and Telegram after the pack layer is stable.
