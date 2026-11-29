# Site Sweep: Drafts, Site Settings and Missing Admin Screens — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Remove the remaining fake and hardcoded content, and fix the admin bugs in `PROJECT_PLAN.md` Phase 1 and 2. Staff can see their drafts; hidden items stop showing publicly; contacts, links, live TV, radio and member numbers come from an admin "Mipangilio" page; Departments and the message inbox get admin screens; role escalation is closed.

**Architecture:** This implements admin-plan Tasks B1 (drafts and visibility), B3 (role checks, partially), B5 (inbox), B6 (site settings), D10 (departments) and D11 (inbox screen), in the **current** admin style. The admin redesign and white theme are not part of it. Public pages keep their current look; only where their data comes from changes.

**Tech Stack:** as `docs/superpowers/plans/2026-11-30-news-article-history-leaders.md`.

**Spec:** `PROJECT_PLAN.md` (Phase 1, Phase 2) and `docs/superpowers/plans/2026-11-28-friendly-admin-panel.md` Tasks B1, B3, B5, B6, D10, D11 (field lists and rules are taken from there). Owner direction 2026-11-30: "the whole project … not some parts"; the look stays the same.

## Global Constraints

- Everything in the previous plan's Global Constraints applies: Python 3.12 venv, no new packages, Alembic only, i18n for new files, admin screens pinned to Swahili with `i18n.getFixedT('sw','admin',…)`.
- `include_drafts=true` from a caller who isn't staff is **ignored** (the public result comes back), as `/leaders` and `/history` already behave.
- Only the public (no-drafts) result is cached.
- **Migrations:** stop the backend (`up.sh stop`), run `alembic upgrade head` on its own, read the output, then start the backend again. Never chain a downgrade.
- Anything empty in site settings is **hidden** on the public site, never shown as a placeholder.

## Review Focus

1. A draft never appears to a logged-out visitor in any list, any detail page, or the home page sections.
2. Site settings empty on first install: no "undefined", no dead `wa.me/` link, no blank map frame.
3. An `admin` (not `super_admin`) tries to create or promote a `super_admin`: refused.
4. A WhatsApp number typed as `+255 754 000 001` still produces a working link.
5. The inbox shows a message's full text and survives a message with no phone or email.

---

### Task S1: Drafts visible to staff, hidden from the public, stable ordering

**Files:** `backend/app/api/v1/endpoints/{news,events,sermons,programs,gallery,branches,departments}.py`, `backend/app/crud/news.py`, `backend/app/models/{department,gallery}.py` (+ schemas), migration `c1d2e3f4a5b6_visibility_flags.py` (down_revision `b7c8d9e0f1a2`: `departments.is_active` default true, `gallery_albums.published` default **true** for existing rows (they are on the site today) and false for new ones, `prayer_requests.is_read` default false), `backend/tests/test_drafts.py`; frontend `content.service.ts`, `useContent.ts`, and each admin section's list hook passes `{ includeDrafts: true }`.

| Resource | visible when | order |
|---|---|---|
| news | `published` | `published_at desc nulls last, id desc` |
| events | `published` | `date asc, id asc` |
| sermons | `published` | `date desc, id desc` |
| programs | `published` | `id desc` |
| gallery | `published` | `date desc nulls last, id desc` |
| branches | `is_active` | `name asc` |
| departments | `is_active` | `name_sw asc` |

- [ ] Tests (parametrised over the paginated resources): `test_public_list_hides_drafts`, `test_staff_list_shows_drafts`, `test_include_drafts_ignored_without_staff`, `test_public_detail_hides_draft` / `test_staff_detail_shows_draft`, `test_events_ordered_by_date`, `test_branches_hide_inactive`. Frontend: `NewsAdmin lists drafts` (the list is called with `include_drafts: true`).
- [ ] Watch them fail; implement; migrate (constraint above); run both suites; commit `feat: staff see drafts; hidden items stay hidden; stable ordering`.

### Task S2: Site settings (backend)

**Files:** as admin-plan B6, migration `d2e3f4a5b6c7_site_settings.py` (down_revision `c1d2e3f4a5b6`). Columns are B6's list plus `members_count` (String, e.g. "12,500+") and `governance_note_sw/en` are **not** added (YAGNI). The pair rule: a pair is either both empty or both filled (422 `{"code":"invalid_field","field":name}` otherwise).

- [ ] Tests: B6's six, plus `test_empty_strings_stored_as_null`.
- [ ] Implement, migrate, commit `feat(api): site settings for contacts, links, live and radio`.

### Task S3: "Mipangilio" admin page

**Files:** `frontend/src/pages/admin/sections/SettingsAdmin.tsx` (+ test), `ContentEditor.tsx` (replace `SettingsPlaceholder`), `services`/`hooks` (`siteSettingsService.get/update`, `useSiteSettings()`, `useUpdateSiteSettings()`), `i18n/locales/{sw,en}/admin.json` (`settings.*`).
Grouped cards: Mawasiliano (address pair, two phones, two emails, WhatsApp, office-hours pair, map link), Mitandao ya Kijamii (Facebook, YouTube, Instagram), Matangazo (live TV link, "we are live now" switch, radio stream link, schedule pair), Takwimu (members). One Save button. Server 422 errors are shown next to the named field.

- [ ] Tests: `loads saved values`, `saves edited phone`, `shows the field error from a 422`.
- [ ] Implement, commit `feat(admin): Mipangilio page for contacts, links, live and radio`.

### Task S4: Public site reads the settings

**Files:** `components/common/Footer.tsx`, `WhatsAppFAB.tsx`, `pages/public/Mawasiliano.tsx`, `Media.tsx`, `Home.tsx` (stats band), `Shirika.tsx` (stats).
- Footer, contact page: address, phones, emails, hours from settings; each line hidden when empty; social icons hidden when their link is empty.
- WhatsApp button hidden when `whatsapp_number` is empty.
- Contact page: map frame only when `map_embed_url` is set.
- Media: Live TV opens `live_tv_url`, Radio uses `radio_stream_url` (`<audio controls>`), schedule text from settings; each hidden when empty.
- Home stats: members from `members_count` (hidden when empty); branches and programs are real counts from the API totals; years = current year − 1891. Shirika stats likewise from real counts.
- [ ] Tests: `footer hides social icons with no link`, `whatsapp button hidden without number`, `contact page shows phone from settings`, `home stats use real branch count`.
- [ ] Implement, screenshot, commit `feat(site): contacts, links, live TV and stats from site settings`.

### Task S5: Departments admin, inbox, and role checks

**Files:** `sections/DepartmentsAdmin.tsx`, `sections/InboxAdmin.tsx` (+ tests), routes `/admin/departments`, `/admin/inbox`, nav items "Idara" and "Ujumbe"; backend `contact.py` (PATCH `is_read`, DELETE, prayers same; editor+), `users.py` + `schemas/user.py` (role must be one of `super_admin|admin|editor|viewer`; only `super_admin` may create or set `admin`/`super_admin`; nobody may change their own role).
- [ ] Tests: `test_admin_cannot_create_super_admin`, `test_admin_cannot_promote_to_admin`, `test_unknown_role_rejected`, `test_mark_message_read`, `test_delete_prayer`; frontend `DepartmentsAdmin saves a department`, `Inbox shows full message and marks it read`.
- [ ] Implement, commit per area.

### Task S6: Check everything in the running app; publish a progress summary

- [ ] Driver screenshots of every public page and every admin section; look at each.
- [ ] Update `PROJECT_PLAN.md` status table.
- [ ] Publish a progress page for the owner to share, with screenshots.
