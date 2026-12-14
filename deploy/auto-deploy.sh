#!/bin/sh
# Auto-deploy on the VPS: cron runs this every minute. When GitHub's main branch has new commits, it takes them
# (discarding any edits made on the server), rebuilds the website and API, and fills new admin sections (seed).
# Log: /var/log/rsf-deploy.log. Run with "force" to deploy now even without new commits.
# shortcut: a failed build isn't retried until the next push (so a broken commit can't rebuild every minute).
set -eu
cd "$(dirname "$0")/.."
git fetch -q origin main
if [ "$(git rev-parse HEAD)" = "$(git rev-parse origin/main)" ] && [ "${1:-}" != force ]; then exit 0; fi
echo "$(date -Is) deploying $(git log -1 --format='%h %s' origin/main)"
git reset -q --hard origin/main
cd deploy
# API first and seed it, so the website build below already reads any new admin sections
docker compose up -d --build api
sleep 5
docker compose exec -T api npm run seed # only fills empty sections and missing fields; never overwrites admin edits
docker compose up -d --build web
docker image prune -f > /dev/null
echo "$(date -Is) deployed"
