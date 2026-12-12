#!/bin/sh
# Rebuilds the website when the admin's "Publish to website" button has left a flag (deploy/publish/requested).
# Run every minute from cron, with flock so two builds never overlap:
#   * * * * * flock -n /tmp/rsf-publish.lock /opt/rao_and_sapru/deploy/publish-watcher.sh >> /var/log/rsf-publish.log 2>&1
cd "$(dirname "$0")" || exit 1
[ -f publish/requested ] || exit 0
mv publish/requested publish/building # a Publish pressed during the build queues the next run
echo "$(date) publishing…"
if docker compose build web && docker compose up -d web; then
  echo "$(date) published"
else
  echo "$(date) publish FAILED (site keeps the previous version)"
fi
rm -f publish/building
