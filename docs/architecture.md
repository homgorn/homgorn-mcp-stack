# Architecture

The platform is organized as a small core with adapter packages around it.

## Layers

1. `core` - typed config, manifest generation, policy checks, and adapter registry data.
2. `server` - MCP server wiring and transport selection.
3. `adapters` - domain-specific read-only tools and resources.
4. `cli` - local operator commands for validation and runtime control.

## Operating rules

- Read-only first.
- No adapter should talk directly to the transport layer.
- No transport should know domain rules.
- Every adapter should be usable in tests without a browser session or external credentials.

