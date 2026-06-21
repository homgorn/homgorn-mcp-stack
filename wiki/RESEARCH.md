# Research

## 2026-06-21

- `@modelcontextprotocol/sdk@1.29.0` is installed locally and exports `McpServer`, `StdioServerTransport`, `Client`, and `StdioClientTransport` through the `server/*` and `client/*` entrypoints.
- The package readme confirms stdio and Streamable HTTP as the supported transports and recommends Streamable HTTP for remote servers.
- The repo keeps the SDK boundary isolated so transport or package changes do not leak into core config code.
- Streamable HTTP server transport must be stateful across requests; stateless mode cannot be reused for multiple POSTs.
- The filesystem adapter now performs read-only root inspection with `stat` and `readdir`, which is a better base for future local indexes than config-only summaries.
