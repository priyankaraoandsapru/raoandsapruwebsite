#!/bin/sh
# Rebuilds the website when the admin's "Publish to website" button has left a flag (deploy/publish/requested).
# Run every minute from cron, with flock so two builds never overlap:
#   * * * * * flock -n /tmp/rsf-publish.lock /opt/rao_and_sapru/deploy/publish-watcher.sh >> /var/log/rsf-publish.log 2>&1
# Writes publish/status ("<state> <ISO time>"), which the admin panel shows under the Publish button.
cd "$(dirname "$0")" || exit 1
[ -f publish/requested ] || exit 0
mv publish/requested publish/building # a Publish pressed during the build queues the next run
echo "building $(date -u +%Y-%m-%dT%H:%M:%SZ)" > publish/status
echo "$(date) publishing…"
if docker compose build web && docker compose up -d web; then
  echo "published $(date -u +%Y-%m-%dT%H:%M:%SZ)" > publish/status
  echo "$(date) published"
else
  echo "failed $(date -u +%Y-%m-%dT%H:%M:%SZ)" > publish/status
  echo "$(date) publish FAILED (site keeps the previous version)"
fi
chmod 644 publish/status
rm -f publish/building
