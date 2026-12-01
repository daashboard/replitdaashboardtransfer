#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

# The post-merge runner can have a different PATH from interactive workflows.
# Prefer the installed pnpm binary, but fall back to Corepack when pnpm is not
# directly exposed.
if command -v pnpm >/dev/null 2>&1; then
  PM=(pnpm)
elif command -v corepack >/dev/null 2>&1; then
  PM=(corepack pnpm)
else
  echo "post-merge setup: pnpm and corepack are both unavailable" >&2
  exit 127
fi

"${PM[@]}" install --frozen-lockfile
"${PM[@]}" --filter @workspace/db run push
