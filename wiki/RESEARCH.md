# Research

## 2026-06-21

- `@modelcontextprotocol/sdk@1.29.0` is installed locally and exports `McpServer`, `StdioServerTransport`, `Client`, and `StdioClientTransport` through the `server/*` and `client/*` entrypoints.
- The package readme confirms stdio and Streamable HTTP as the supported transports and recommends Streamable HTTP for remote servers.
- The repo keeps the SDK boundary isolated so transport or package changes do not leak into core config code.
- Streamable HTTP server transport must be stateful across requests; stateless mode cannot be reused for multiple POSTs.
- The filesystem adapter now performs read-only root inspection with `stat` and `readdir`, which is a better base for future local indexes than config-only summaries.

## 2026-06-22

- GitHub CLI is available locally and authenticated against the `homgorn` account, so repo description and topic edits can be done after the initial push.
- The repository is published under the `homgorn-mcp-stack` name, with the old `mcp-platform` naming retained only where it is historical or internal.
- The WordPress adapter can normalize `siteUrl` into `wp-json/` and optionally probe the public REST index when probing is explicitly enabled.
- The GitHub adapter can normalize `owner/repo` references into the GitHub REST API URL and optionally probe public repository metadata when probing is explicitly enabled.
- The WooCommerce adapter can normalize `siteUrl` into WordPress and WooCommerce REST endpoints and optionally probe the public store and REST API roots when probing is explicitly enabled.
- The safety layer defaults to read-only and requires confirmation for any write-capable action plan.
- The evidence layer models URL, DOM, screenshot, and selector artifacts as first-class records.
- The snapshots layer keeps competitor, portfolio, and price records separate from exporters.
- The exporters layer can render Markdown, JSON, CSV, and WordPress import bundles without mutating source snapshots.
- The style layer keeps response guidance explicit, concise, and human-readable.
- The Telegram layer currently plans and previews notifications before any send step.
- A separate `wiki/` directory is still the right place to keep durable stack memory instead of relying on transient chat context.
