#!/usr/bin/env bash
# Start (or stop) the Kanisa backend (FastAPI :8000) and frontend (Vite :5173), detached.
#   .claude/skills/run-churchwebsite/up.sh         start both, wait until they answer
#   .claude/skills/run-churchwebsite/up.sh stop    stop both
# The site is served packed (built once, then `vite preview`): about 20 files / 0.8 MB per visit
# instead of developer mode's ~136 files / 18 MB, which took 10-16 s to open on a phone.
# After changing frontend code run `up.sh stop && up.sh` to rebuild. DEV=1 up.sh = developer mode.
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
    ss -ltn | grep -qE ':(8000|5173|80)\b' || exit 0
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
  if [ "${DEV:-}" = 1 ]; then
    (cd "$ROOT/frontend" && setsid nohup "$NPM" run dev -- --host 0.0.0.0 >/tmp/kanisa-frontend.log 2>&1 &)
  else
    (cd "$ROOT/frontend" && "$NPM" run build >/tmp/kanisa-build.log 2>&1) \
      || { echo "frontend build failed, see /tmp/kanisa-build.log"; exit 1; }
    (cd "$ROOT/frontend" && setsid nohup "$ROOT/frontend/node_modules/.bin/vite" preview --host 0.0.0.0 --port 5173 --strictPort \
      >/tmp/kanisa-frontend.log 2>&1 &)
  fi
fi
# Plain address without ":5173" (http://100.95.33.43). Needs the one-time system setting
# net.ipv4.ip_unprivileged_port_start=80 (see SKILL.md); skipped until it is set.
if [ "${DEV:-}" != 1 ] && [ "$(cat /proc/sys/net/ipv4/ip_unprivileged_port_start)" -le 80 ] \
   && [ "$(up http://localhost:80/)" != 200 ]; then
  (cd "$ROOT/frontend" && setsid nohup "$ROOT/frontend/node_modules/.bin/vite" preview --host 0.0.0.0 --port 80 --strictPort \
    >/tmp/kanisa-frontend-80.log 2>&1 &)
fi

for _ in $(seq 1 60); do
  b=$(up http://localhost:8000/health); f=$(up http://localhost:5173/)
  if [ "$b" = 200 ] && [ "$f" = 200 ]; then
    echo "backend :8000 OK, frontend :5173 OK"
    if [ "$(cat /proc/sys/net/ipv4/ip_unprivileged_port_start)" -le 80 ] && [ "${DEV:-}" != 1 ]; then
      for _ in $(seq 1 20); do [ "$(up http://localhost:80/)" = 200 ] && { echo "frontend :80 OK"; break; }; sleep 0.5; done
    fi
    exit 0
  fi
  sleep 1
done
echo "timed out: backend=$b frontend=$f; see /tmp/kanisa-backend.log /tmp/kanisa-frontend.log"; exit 1
