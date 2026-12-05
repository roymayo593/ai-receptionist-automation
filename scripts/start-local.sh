#!/usr/bin/env bash
# Start self-hosted n8n (free Community Edition) + a free Cloudflare quick tunnel.
# Usage: ./scripts/start-local.sh      Stop with Ctrl+C (stops both).
# n8n editor:  http://localhost:5678
# Public webhook for Retell: printed below. It changes on every start, so update
# the two Retell custom-function URLs each time.
set -euo pipefail

export PATH="/opt/homebrew/opt/node@22/bin:$PATH"   # n8n needs Node 20.19–24
LOG="$(mktemp -t cloudflared)"

cloudflared tunnel --url http://localhost:5678 --no-autoupdate >"$LOG" 2>&1 &
TUNNEL_PID=$!
trap 'kill $TUNNEL_PID 2>/dev/null; rm -f "$LOG"' EXIT

echo "Starting Cloudflare tunnel..."
URL=""
for _ in $(seq 1 30); do
  URL="$(grep -oE 'https://[a-z0-9-]+\.trycloudflare\.com' "$LOG" | head -1 || true)"
  [ -n "$URL" ] && break
  sleep 1
done
[ -z "$URL" ] && { echo "Tunnel failed to start:"; cat "$LOG"; exit 1; }

echo
echo "  Public URL:       $URL"
echo "  Retell function:  $URL/webhook/receptionist"
echo "  n8n editor:       http://localhost:5678"
echo

export WEBHOOK_URL="$URL/"
# Keep the editor and OAuth callbacks on localhost so Google sign-in keeps
# working even though the tunnel URL changes on every start.
export N8N_EDITOR_BASE_URL="http://localhost:5678/"
export GENERIC_TIMEZONE="America/Chicago"
export TZ="America/Chicago"
export N8N_DIAGNOSTICS_ENABLED=false
export N8N_PERSONALIZATION_ENABLED=false
export N8N_RUNNERS_ENABLED=true

n8n start
