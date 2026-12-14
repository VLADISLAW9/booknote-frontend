#!/usr/bin/env bash
set -euo pipefail

if [[ $# != 1 || ! "$1" =~ ^booknote-v[0-9]+[.][0-9]+[.][0-9]+$ ]]; then
  echo 'Expected a single Booknote release tag.' >&2
  exit 2
fi

cd /opt/booknote
export BOOKNOTE_RELEASE="$1"

exec 9>/run/lock/booknote-deploy.lock
flock 9

current_image=$(docker ps \
  --filter label=com.docker.compose.project=booknote \
  --filter label=com.docker.compose.service=frontend \
  --format '{{.Image}}')
current_tag=${current_image##*:}
if [[ "$current_tag" =~ ^booknote-v[0-9]+[.][0-9]+[.][0-9]+$ ]] &&
  ! printf '%s\n' "$current_tag" "$BOOKNOTE_RELEASE" | sort -V -C; then
  echo "Skipping $BOOKNOTE_RELEASE because $current_tag is already running."
  exit 0
fi

docker compose --env-file /opt/booknote/.env -p booknote \
  -f compose.yaml -f compose.release.yaml up -d --no-build --pull always --wait --wait-timeout 90
