# Church Website — Plan to Finish

Spec: `SITE_MAP_WEBSITE_KANISA.docx` (Swahili site map). Target: bilingual (SW primary, EN) website for the
Moravian Church Tanzania, Southern Western Province (Mbeya), with a CMS admin panel.

Review date: 2026-11-28. Credentials are NOT stored here — see `backend/.env`.

## Where things stand

| Area | Status |
|---|---|
| Backend API (FastAPI, 14 routers, JWT auth, roles, cache, rate limits) | Built |
| PostgreSQL `churchdb` | Running; schema at first migration only; **all content tables empty** |
| Public pages (9 menu pages) | Built and wired to API, except Historia (still mock data) |
| Admin panel | News, Events, Leaders, Programs, Branches, Sermons, Gallery, Users, Hero |
| Tests | 9 trivial tests (health, token, pagination) |
| Git | ~50 modified + several new files **uncommitted** |

## Phase 0 — Make it run again (blockers)

1. Rebuild the backend venv: the OS Python became 3.14, `venv_linux` was built for 3.12 and is now broken.
   `cd backend && rm -rf venv_linux && python3.12 -m venv venv_linux && venv_linux/bin/pip install -r requirements.txt`
2. Install npm (Node 22 is there, npm is not): `sudo apt install npm`, then `cd frontend && npm install`.
3. Apply the pending migration (hero settings + daily verses): `venv_linux/bin/alembic upgrade head`.
4. Add `backend/venv_linux/` and `frontend/.env.production` to `.gitignore`; commit the uncommitted work.
5. Confirm `npm run build` and `npm run lint` pass.

## Phase 1 — Fix bugs that break the admin

1. Admin can't see draft news: `GET /news` and `GET /news/{id}` only return published items, and the admin
   uses them. Add an editor-only "include unpublished" path.
2. Events, programs, sermons, branches and leaders: public lists show unpublished/inactive items, and lists have no ORDER BY.
3. Users: an `admin` can create or promote a `super_admin`, and `role` accepts any string. Validate roles and
   only let super_admin grant admin/super_admin. Add a password-reset endpoint.
4. Gallery: `PATCH /gallery/{id}` ignores photos, so you can't add photos to an existing album.
5. The rate limiter's 200/min default is never applied (no SlowAPI middleware).

## Phase 2 — Missing features from the site map

| Site-map item | Gap |
|---|---|
| Habari: article page | `/habari/:id` renders the list; there is no article detail view |
| Historia | Still uses `mockData`; needs a backend model + admin (or static content in i18n) |
| Idara (departments) | API exists, **no admin screen** |
| Contact messages / prayer requests | API exists, **no admin inbox** (mark read, delete) |
| Daily verses | API exists; check HeroAdmin covers CRUD |
| Media: Live TV / Radio | YouTube/Facebook links and radio stream are hardcoded placeholders; need site settings + embed + "Live Now" toggle |
| Broadcast / radio schedule | Not built |
| Shirika: branches map | Google Maps embed (model has `lat/lng/map_url`) |
| Mawasiliano | Google Map, real phone/email/hours |
| Footer | Social links point to generic facebook.com/youtube.com; phone numbers are placeholders |
| Admin "Mipangilio" (settings) | Placeholder page. Build a site-settings table for contacts, socials, stream URLs, hours. This one feature fixes the 3 rows above. |
| Utawala: governance docs (Katiba, Sera) | Not built (PDF upload + list) |
| Live chat support | Not built (WhatsApp FAB exists; this is probably enough) |

## Phase 3 — Content
Load real content: leaders, branches, departments, programs, history, sermons, photos, verses. The database is empty today.

## Phase 4 — Production readiness
1. New strong `SECRET_KEY`, new admin password, `APP_ENV=production`, real `ALLOWED_ORIGINS`.
2. Replace `create_all` on startup with Alembic only; fix `alembic.ini`/docker-compose to match the real DB.
3. SEO: per-page `<Helmet>` titles/meta (only set up in `main.tsx`), sitemap.xml, robots.txt, OG images.
4. Performance: image resizing/compression on upload (low-data users), lazy loading, bundle check.
5. Deploy: VPS with Nginx (serve `frontend/dist`, proxy `/api` and `/media/files`), systemd/gunicorn for the API,
   Let's Encrypt SSL, daily `pg_dump` + media backup.
6. Tests: API tests for auth/RBAC and the CRUD for each resource.

## Suggested order
Phase 0, then 1, then the Site Settings feature (unblocks Media/Contact/Footer), then the news detail page,
Departments admin, Inbox, Historia, then Phase 3 content, then Phase 4 deploy.
