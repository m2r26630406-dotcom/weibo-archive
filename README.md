# Weibo Archive — mobile-first starter

This is a deployable Cloudflare Worker starter for a mobile-first archive dashboard.

## Important scope
This starter provides the interface, task API, D1 schema, and R2 storage bindings.
It does **not** yet fetch Weibo accounts or Super Topics. A supported, authorized
Weibo data source must be validated before enabling bulk collection. It does not
bypass login, privacy settings, anti-bot controls, or platform restrictions.

## Files
- `src/index.js` — Worker API and mobile web UI
- `migrations/0001_init.sql` — D1 schema
- `wrangler.toml` — Cloudflare bindings

## Deploy later
Connect this repository to Cloudflare Workers through the dashboard's Git integration.
Create a D1 database and R2 bucket, then update the binding IDs/names in `wrangler.toml`.
Apply the migration using Cloudflare's D1 migration workflow.

Do not add Weibo passwords, session cookies, or access tokens to source code.
