#!/usr/bin/env bash
# Deploy Quorum's 3 services to Fly.io in the right order.
#
# Prereqs:
#   - fly CLI installed + authenticated (`fly auth login`)
#   - The 3 apps already created (see fly/*.toml headers for one-time setup)
#   - Secrets already set per fly/*.toml comments
#   - Postgres provisioned + attached to quorum-api
#
# Run:
#   bash scripts/deploy_fly.sh

set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

echo "==> Deploying MCP tool server (quorum-mcp)"
fly deploy -a quorum-mcp -c fly/mcp.toml --remote-only

echo "==> Deploying API (quorum-api) — runs alembic migrations as release_command"
fly deploy -a quorum-api -c fly/api.toml --remote-only

echo "==> Deploying frontend console (quorum-console)"
fly deploy -a quorum-console -c fly/frontend.toml --remote-only

echo
echo "Done. Health-check the deployment:"
echo "  fly status -a quorum-api"
echo "  curl https://quorum-console.fly.dev/api/health"
echo
echo "Console URL:"
echo "  fly info -a quorum-console --json | jq -r '.Hostname' | awk '{print \"https://\" \$0}'"
