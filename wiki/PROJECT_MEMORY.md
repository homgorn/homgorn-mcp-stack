# Project Memory

## Working assumptions

- Read-only behavior is the default.
- Core logic should not depend on browser sessions.
- Adapter code should stay separate from transport code.

## Near-term goals

- Get a minimal MCP server running locally.
- Keep a live file and docs index.
- Add adapter packs one at a time, each with tests.
- Use stateful Streamable HTTP as the remote entrypoint.
- Use the filesystem adapter as the first real index layer for local roots and project mirrors.
