---
name: run-churchwebsite
description: Start, run, stop, test and screenshot the Kanisa (Moravian Church Tanzania) website - FastAPI backend on :8000 plus React/Vite frontend on :5173, public pages and the admin panel. Use when asked to run the system, start the site, take screenshots of a page or the admin panel, check a UI change in the real app, or run the backend/frontend tests.
---

The Kanisa site is driven headlessly: `up.sh` starts both servers detached, and
`driver.mjs` drives Google Chrome over the DevTools protocol (Node 22's built-in
`fetch` + `WebSocket`, no Playwright needed). It logs in to the admin panel itself and
writes full-page PNGs. All paths are relative to the repo root.

The owner works from a phone over Remote Control and cannot open a browser on this
machine: **send them the PNGs** (SendUserFile) instead of a localhost URL.

## Prerequisites (already on this machine; nothing was installed)

- PostgreSQL 16 running locally, DB `churchdb` (`pg_isready` must succeed).
- Backend venv `backend/venv_linux` (Python 3.12). Never the system `python3`
  (3.14) and never `backend/.venv` (a stale Windows venv).
- Frontend deps in `frontend/node_modules`; npm is `~/.local/bin/npm` (the apt npm
  is broken). No `sudo` - the owner can't type a password.
- `/usr/bin/google-chrome`, Node v22.

## Run (agent path)

The site on :5173 is the **packed build** (`vite build`, then `vite preview`), not developer
mode: about 20 files / 0.8 MB per visit instead of ~136 files / 18 MB, which took 10-16 s to
open on the owner's phone. After changing frontend code, run `up.sh stop && up.sh` to rebuild
(build log: /tmp/kanisa-build.log). `DEV=1 up.sh` starts developer mode instead.
Plain address on port 80 (`http://100.95.33.43`, no `:5173`): up.sh also starts a second
`vite preview --port 80` once this one-time setting exists (run by the owner, needs sudo):
`echo 'net.ipv4.ip_unprivileged_port_start=80' | sudo tee /etc/sysctl.d/60-kanisa-port80.conf && sudo sysctl --system && sudo ufw allow 80/tcp`.
Never `pkill -f` a pattern from an interactive command line: it matches and kills its own shell.
Use `up.sh stop`.

```bash
.claude/skills/run-churchwebsite/up.sh                      # starts both, waits for 200s (~7 s); runs alembic upgrade head first
node .claude/skills/run-churchwebsite/driver.mjs /tmp/kanisa-shots   # default tour: 8 PNGs
.claude/skills/run-churchwebsite/up.sh stop                 # when finished
```

`up.sh` is idempotent: a server that already answers is left alone. Logs go to
`/tmp/kanisa-backend.log` and `/tmp/kanisa-frontend.log`.

Pick pages, optionally with a viewport size (default 1366x900):

```bash
node .claude/skills/run-churchwebsite/driver.mjs /tmp/kanisa-shots / /habari /@390x844 /admin/news
```

- Default tour: `/ /habari /mawasiliano /@390x844 /admin/login /admin /admin/news /admin/hero`.
- Output: `<outDir>/<path-with-dashes>[@WxH].png` (`home.png`, `admin-news.png`, ...),
  plus one line per page with its first heading. The line also shows `ERRORS: ...`
  for console errors and exceptions, `(ended on /x)` if the page redirected, and
  `still-hidden=N` if animations never revealed some elements.
- Exit code 1 if any page logged a console error or threw.
- Any `/admin/*` page except `/admin/login` triggers a login through the API first, and the
  tokens are put in `localStorage` (`access_token`, `refresh_token`), as the app does.
  The login can be changed with the `ADMIN_EMAIL`/`ADMIN_PASSWORD` env vars; the defaults
  are the dev super-admin `admin@moravian-tz.or.tz` / `admin123`. `SITE` and `API`
  env vars change the base URLs.
- **Look at the PNGs** (Read tool) before reporting; the heading line alone doesn't prove the page rendered.

API smoke test with curl:

```bash
curl -s localhost:8000/health                                  # {"status":"ok",...}
curl -s localhost:8000/api/v1/verses                           # 3 seeded verses
curl -s -X POST localhost:8000/api/v1/auth/login -H 'Content-Type: application/json' \
  -d '{"email":"admin@moravian-tz.or.tz","password":"admin123"}'   # access_token + refresh_token
```

## Test

```bash
cd backend && venv_linux/bin/python -m pytest -q     # 11 passed (uses schema kanisa_test inside churchdb)
cd frontend && ~/.local/bin/npm test                 # vitest: 2 files, 5 tests passed
```

## Gotchas

- **Blank sections in full-page screenshots.** Public pages reveal sections with
  framer-motion `whileInView` + `viewport={{ once: true }}`, so a section stays at
  opacity 0 until it has been scrolled into view. The driver scrolls the whole page
  before capturing. Use `document.documentElement.scrollHeight` for the length:
  `document.body.scrollHeight` is shorter here, and an earlier version that used it
  left "Programs & Projects", "Events" and "Join Our Community" blank.
- **Empty cards are not a bug.** The news, events, leaders and programs tables are
  empty, so those home sections show empty placeholder cards. The stats band
  (12,500+, 198, 133, 12) is hard-coded and shows numbers anyway.
- **API docs are at `/api/docs`** (and `/api/openapi.json`), not `/docs` or
  `/api/v1/docs`. Health is `/health`, not under `/api/v1`.
- **Login takes JSON**, not an OAuth2 form. Form-encoded bodies return 422 `model_attributes_type`.
- **Opening the site from a phone.** `frontend/.env.local` must say `VITE_API_URL=/api/v1`
  (relative); Vite proxies `/api` and `/media/files` to :8000 (`vite.config.ts`). Then
  http://192.168.0.199:5173 (same Wi-Fi) or http://100.95.33.43:5173 (Tailscale) work.
  The `/api` proxy must keep the visitor's Host header (`changeOrigin: false`), or FastAPI's
  "/gallery" → "/gallery/" redirect points at localhost:8000 and fails off-machine. Check with
  `SITE=http://100.95.33.43:5173 node .claude/skills/run-churchwebsite/driver.mjs <dir> /media/tv`.
- **No `chromium-cli`, Playwright or `gh` on this machine.** Don't reach for them;
  `driver.mjs` covers browser driving.
- **Vite's first start after a lockfile change** prints "Re-optimizing dependencies"
  and takes a few seconds longer; `up.sh` waits up to 60 s.

- **Migrations: stop the backend first and never chain a downgrade.** Before
  2026-11-30 the app ran `create_all` on startup, so the `--reload` server created a new
  model's table and `alembic upgrade` then failed with "already exists". A
  `downgrade -1` chained after it with `&&` behind a `| tail` (which hides the exit code)
  dropped `hero_settings` and `daily_verses`; they were restored from the a1b2c3d4e5f6
  seed. Run `up.sh stop`, then `venv_linux/bin/alembic upgrade head` on its own, read the
  output, then `up.sh`. Use `set -e -o pipefail` in any chained database command.

## Troubleshooting

- **Claude Code reports the server's background task "failed" with exit 143/144**
  after `up.sh stop`: that is the SIGTERM from stopping it, not a crash.
- **Bash call dies with exit 144 when running `pkill -f "<pattern>"`**: in Claude
  Code the Bash wrapper's own command line contains the pattern, so pkill kills its
  own shell. Use `up.sh stop`, which keeps the patterns inside the script.
- **`/docs` returns 404 in the backend log**: wrong path; see Gotchas.
- **`admin login failed for ... (HTTP 401): {"detail":"Invalid credentials."}`**,
  exit 1: wrong `ADMIN_EMAIL`/`ADMIN_PASSWORD`. The driver shuts Chrome down on
  every exit path, so nothing is left on port 9333.
