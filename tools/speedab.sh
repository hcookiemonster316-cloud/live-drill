#!/usr/bin/env bash
# Before/after speed check for a change (optimization rule): builds HEAD and the working tree the way Pages does,
# then runs tests/speedab.js on both. Usage: tools/speedab.sh [profiles] [runs]
set -euo pipefail; export ESBUILD=${ESBUILD:-/opt/npm-tools/node_modules/esbuild/bin/esbuild}; cd "$(dirname "$0")/.."; R=$(pwd)
rm -rf /tmp/sab_head /tmp/sab_A /tmp/sab_B; git worktree remove --force /tmp/sab_head 2>/dev/null || true
git worktree add -q --detach /tmp/sab_head HEAD
( cd /tmp/sab_head && tools/build-site.sh /tmp/sab_A >/dev/null 2>&1 ) && tools/build-site.sh /tmp/sab_B >/dev/null 2>&1
git worktree remove --force /tmp/sab_head
export ESBUILD=${ESBUILD:-/opt/npm-tools/node_modules/esbuild/bin/esbuild}
node tests/speedab.js /tmp/sab_A /tmp/sab_B "${1:-desktop,phone-low}" "${2:-2}"
