#!/usr/bin/env bash
# Pull the latest code, rebuild the container and check that the game answers.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")"

PORT=9887

command -v docker >/dev/null || { echo "Docker is not installed." >&2; exit 1; }
command -v curl >/dev/null || { echo "curl is not installed." >&2; exit 1; }
if docker compose version >/dev/null 2>&1; then
  DC=(docker compose)
elif command -v docker-compose >/dev/null; then
  DC=(docker-compose)
else
  echo "Docker Compose is not installed." >&2; exit 1
fi

if [ "${1:-}" != "--no-pull" ]; then
  git pull --ff-only
fi

# With DOMAIN in .env the HTTPS front starts too.
DOMAIN="$(sed -n 's/^DOMAIN=//p' .env 2>/dev/null | tail -n 1 || true)"
if [ -n "$DOMAIN" ]; then
  DC+=(--profile https)
fi

"${DC[@]}" up -d --build

for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/" 2>/dev/null && curl -fsS -o /dev/null "http://127.0.0.1:${PORT}/api/health" 2>/dev/null; then
    echo "Deployed: http://$(hostname):${PORT}/"
    if [ -n "$DOMAIN" ]; then echo "HTTPS: https://${DOMAIN}/"; fi
    exit 0
  fi
  sleep 1
done

echo "The game or its save server did not answer on port ${PORT}. Last logs:" >&2
"${DC[@]}" logs --tail 50 >&2
exit 1
