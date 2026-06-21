# Roadmap

## Phase 1

- repo scaffold
- config model
- manifest generation
- stdio MCP server
- local tests

## Phase 2

- streamable HTTP transport
- WordPress adapter pack
- GitHub adapter pack
- filesystem adapter pack

## Notes

- Streamable HTTP is implemented as a stateful transport with session IDs.
- The transport must stay alive across requests; stateless mode is only safe for one-off handlers.
- The filesystem adapter pack is now implemented and used by the server for read-only root inspection.

## Phase 3

- Playwright adapter pack
- indexing and export jobs
- notifications
- registry publishing flow
