#!/usr/bin/env bash
# Pull the latest main, build, and atomically switch the served release.
# Exit code 75 means server/API code changed and the service should restart.
set -euo pipefail
: "${REPO_DIR:?REPO_DIR is required}" "${RELEASES_DIR:?RELEASES_DIR is required}" "${CURRENT_LINK:?CURRENT_LINK is required}"
cd "$REPO_DIR"
branch="${GITHUB_BRANCH:-main}"
old=$(git rev-parse HEAD)
git fetch --quiet origin "$branch"
git reset --hard "origin/$branch"
new=$(git rev-parse HEAD)
lock_changed=false
if [ "$old" != "$new" ] && ! git diff --quiet "$old" "$new" -- package-lock.json; then lock_changed=true; fi
if [ ! -d node_modules ] || [ "$lock_changed" = true ]; then
  npm ci --no-audit --no-fund
fi
ASTRO_TELEMETRY_DISABLED=1 npm run build
mkdir -p "$RELEASES_DIR"
release="$RELEASES_DIR/$(date +%Y%m%d%H%M%S)-${new:0:7}"
cp -r dist "$release"
ln -sfn "$release" "$CURRENT_LINK.tmp"
mv -Tf "$CURRENT_LINK.tmp" "$CURRENT_LINK"
ls -1dt "$RELEASES_DIR"/* | tail -n +6 | xargs -r rm -rf
if [ "$old" != "$new" ] && ! git diff --quiet "$old" "$new" -- server functions src/lib/admin package-lock.json deploy; then
  exit 75
fi
