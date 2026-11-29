#!/usr/bin/env bash
# Start (or stop) the Kanisa backend (FastAPI :8000) and frontend (Vite :5173), detached.
#   .claude/skills/run-churchwebsite/up.sh         start both, wait until they answer
#   .claude/skills/run-churchwebsite/up.sh stop    stop both
# Logs: /tmp/kanisa-backend.log, /tmp/kanisa-frontend.log
set -u
ROOT=$(cd "$(dirname "$0")/../../.." && pwd)
NPM=$(command -v npm || echo "$HOME/.local/bin/npm")

if [ "${1:-}" = stop ]; then
  pkill -f "uvicorn app.main:app" && echo "backend stopped" || echo "backend not running"
  pkill -f "$ROOT/frontend/node_modules/.bin/vite" && echo "frontend stopped" || echo "frontend not running"
  # Wait for the ports to close: a dying server still answers for a moment, and an
  # immediate `up.sh` would then skip starting a new one.
  for _ in $(seq 1 30); do
    ss -ltn | grep -qE ':(8000|5173)\b' || exit 0
    sleep 0.5
  done
  echo "warning: port 8000 or 5173 still in use"; exit 1
fi

pg_isready -q || { echo "PostgreSQL is not accepting connections (pg_isready failed)"; exit 1; }

up() { curl -s -o /dev/null -w "%{http_code}" "$1" 2>/dev/null; }

if [ "$(up http://localhost:8000/health)" != 200 ]; then
  (cd "$ROOT/backend" && venv_linux/bin/alembic upgrade head >/tmp/kanisa-alembic.log 2>&1) \
    || { echo "alembic upgrade failed, see /tmp/kanisa-alembic.log"; exit 1; }
  (cd "$ROOT/backend" && setsid nohup venv_linux/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload \
    >/tmp/kanisa-backend.log 2>&1 &)
fi
if [ "$(up http://localhost:5173/)" != 200 ]; then
  (cd "$ROOT/frontend" && setsid nohup "$NPM" run dev -- --host 0.0.0.0 >/tmp/kanisa-frontend.log 2>&1 &)
fi

for _ in $(seq 1 60); do
  b=$(up http://localhost:8000/health); f=$(up http://localhost:5173/)
  [ "$b" = 200 ] && [ "$f" = 200 ] && { echo "backend :8000 OK, frontend :5173 OK"; exit 0; }
  sleep 1
done
echo "timed out: backend=$b frontend=$f; see /tmp/kanisa-backend.log /tmp/kanisa-frontend.log"; exit 1
