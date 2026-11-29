# News Article Page, Admin-Managed History and Former Leaders Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** "Soma zaidi" opens the full article; the History timeline and former leaders come from the admin; hidden leaders stop showing publicly. The public pages keep their current look.

**Architecture:** A `history_milestones` table and `/api/v1/history` endpoint in the existing FastAPI style (plan Task B7 shape plus a `kind` column). `leaders` gains `is_former`; public lists filter by visibility, and staff pass `include_drafts=true` with their token. The frontend adds `HabariDetail`, a `HistoryAdmin` section in the current admin style, and switches `Historia` from `mockData` to the API.

**Tech Stack:** FastAPI 0.115, SQLAlchemy 2.0, Alembic, PostgreSQL 16, pytest; React 19, TanStack Query 5, i18next, Vitest + Testing Library.

**Spec:** `docs/superpowers/specs/2026-11-30-news-article-history-leaders-design.md`

## Global Constraints

- Backend commands run from `backend/` with `venv_linux/bin/...` (Python 3.12). Frontend commands run from `frontend/` with `~/.local/bin/npm`.
- No new packages.
- Schema changes go through one Alembic migration, revision `b7c8d9e0f1a2`, down_revision `a1b2c3d4e5f6`.
- No mixed languages: every new user-visible string in a **new** file comes from i18next (`pages` or `admin` namespace) with the same keys in `sw` and `en`. Files already in `src/test/i18n-pending.json` may keep the literal style they use today. `npm test` (parity and hardcoded-string tests) must pass.
- Public pages keep their current markup, classes and animations. Only the data source changes.
- Article text is plain text: render it with `whitespace-pre-line`, never `dangerouslySetInnerHTML`.
- `kind` values: `founding | growth | leadership | achievement`, default `growth`. Labels: sw Mwanzo / Ukuaji / Uongozi / Mafanikio; en Founding / Growth / Leadership / Achievement.

## Review Focus

1. **A logged-out visitor sends `include_drafts=true`.** They must still get only visible items; drafts must never leak. Test: `test_include_drafts_ignored_without_staff_token` (Task 1).
2. **The cache serves a staff list to the public.** A staff call with drafts must not be cached under the public key. Test: `test_public_list_after_staff_list_has_no_drafts` (Task 1).
3. **An article id that doesn't exist, or isn't a number (`/habari/abc`).** The page shows "not found" with a link back, no crash or blank page. Test: `HabariDetail › shows not found for a bad id` (Task 3).
4. **Seed script run twice.** It must not create duplicate entries. Test: `test_seed_history_is_idempotent` (Task 2).
5. **Admin edits a hidden leader.** The admin list must still show hidden and former leaders after the public filter lands. Test: `LeadersAdmin › lists hidden and former leaders` (Task 5).

---

### Task 1: Backend: history entries, former leaders, visibility filters

**Files:**
- Create: `backend/app/models/history.py`, `backend/app/schemas/history.py`, `backend/app/api/v1/endpoints/history.py`
- Create: `backend/alembic/versions/b7c8d9e0f1a2_history_and_former_leaders.py`
- Modify: `backend/app/models/__init__.py`, `backend/app/models/leader.py`, `backend/app/schemas/leader.py`, `backend/app/crud/__init__.py`, `backend/app/api/v1/router.py`, `backend/app/api/v1/endpoints/leaders.py`, `backend/app/dependencies.py`
- Test: `backend/tests/test_history.py`, `backend/tests/test_leaders.py`

**Interfaces:**
- Produces model `HistoryMilestone` (table `history_milestones`): `id`, `year` Integer not null, `title_sw`, `title_en` String(500) not null, `description_sw`, `description_en` Text not null, `kind` String(20) not null default `"growth"`, `image` String(1000) nullable, `sort_order` Integer default 0, `published` Boolean default False, plus `TimestampMixin`.
- Produces schemas `HistoryCreate`, `HistoryUpdate` (all optional), `HistoryResponse` (`id` + timestamps). `kind` is a `Literal["founding","growth","leadership","achievement"]`.
- Produces `Leader.is_former` Boolean default False, in `LeaderBase` (`is_former: bool = False`) and `LeaderUpdate` (`Optional[bool]`).
- Produces `get_optional_editor(credentials = Depends(HTTPBearer(auto_error=False)), db) -> User | None` in `app/dependencies.py`: the user if the token is a valid access token for an active `editor`/`admin`/`super_admin`, else `None`. Never raises.
- Produces `GET /api/v1/history/?include_drafts=bool`: a **plain list** (not paginated) of `HistoryResponse`, ordered by `sort_order` asc then `year` asc. Drafts are included only when `include_drafts` is true **and** `get_optional_editor` returns a user. `GET /history/{id}` returns 404 for unpublished items unless a staff user asks. POST, PATCH and DELETE need `get_current_editor`, mirroring `events.py`.
- Changes `GET /api/v1/leaders/` to accept `include_drafts` the same way. Without staff it returns only `is_active == True`, ordered by `sort_order` then `id`.
- Caching: only the public (no-drafts) list is cached; any write clears the prefix (`history:` / `leaders:`).

- [ ] **Step 1: Write the failing tests** in `tests/test_history.py` (use the `client` and `auth` fixtures from `conftest.py`; a helper posts a valid milestone with `auth("editor")`):
  - `test_public_history_in_order`: years 1960, 1891, 2000, all published with `sort_order` 0 → `[1891, 1960, 2000]`.
  - `test_history_draft_hidden`: an unpublished entry is absent from `GET /api/v1/history/`, and `GET /history/{id}` returns 404.
  - `test_include_drafts_needs_staff`: with `auth("editor")` and `include_drafts=true` the draft is listed.
  - `test_include_drafts_ignored_without_staff_token`: no token plus `include_drafts=true` → draft absent, status 200.
  - `test_public_list_after_staff_list_has_no_drafts`: a staff draft list call, then a public call → draft absent.
  - `test_history_write_needs_login`: POST without a token → 401 or 403.
  - `test_history_kind_rejected_when_unknown`: POST `kind="other"` → 422.

  And in `tests/test_leaders.py`:
  - `test_public_leaders_hide_inactive`: active and inactive leaders → only the active one is public; with `auth("editor")` + `include_drafts=true`, both.
  - `test_leader_is_former_roundtrip`: create with `is_former=True`, read back `True`; default is `False`.
- [ ] **Step 2: Run them to see them fail.** Run `venv_linux/bin/python -m pytest tests/test_history.py tests/test_leaders.py -q`. Expected: failures (404 on `/history`, missing `is_former`).
- [ ] **Step 3: Implement** the model, schemas, `crud_history = CRUDBase(HistoryMilestone)`, the endpoint, the router entry, `is_former`, the leaders filter and `get_optional_editor`. Ordering and filtering go in the endpoint's query (`db.query(...).filter(...).order_by(...)`), not in `CRUDBase`, so the other resources are untouched. The migration creates the table, and adds `leaders.is_former` with `server_default=sa.false()` so existing rows get `False`.
- [ ] **Step 4: Migrate and run everything.** Run `venv_linux/bin/alembic upgrade head && venv_linux/bin/python -m pytest -q`. Expected: all pass (11 existing + new).
- [ ] **Step 5: Commit.** `git add -A backend && git commit -m "feat(api): history milestones, former leaders, hide inactive leaders"`

### Task 2: Seed the 6 existing timeline entries

**Files:**
- Create: `backend/scripts/seed_history.py`, `backend/scripts/__init__.py` (empty)
- Test: `backend/tests/test_seed_history.py`

**Interfaces:**
- Consumes: `HistoryMilestone` (Task 1).
- Produces `seed_history(db: Session) -> int` (number of rows inserted) and a `__main__` block that opens `SessionLocal()`, calls it, and prints `inserted N`.
- Data: the 6 entries in `frontend/src/data/mockData.ts` `mockHistory` (years 1891, 1897, 1926, 1964, 1988, 2024), with titles and descriptions copied verbatim, `kind` = the mock's `type`, `published=True`, `sort_order=0`, `image=None`. An entry is skipped if a row with the same `year` and `title_sw` already exists.

- [ ] **Step 1: Write the failing tests:** `test_seed_history_inserts_six` (returns 6; years in order 1891…2024; all published) and `test_seed_history_is_idempotent` (second call returns 0; still 6 rows).
- [ ] **Step 2: Run them to see them fail.** `venv_linux/bin/python -m pytest tests/test_seed_history.py -q` fails with ImportError.
- [ ] **Step 3: Implement `seed_history`.**
- [ ] **Step 4: Run the tests, then seed the real database once.** `venv_linux/bin/python -m pytest -q` passes; then `venv_linux/bin/python -m scripts.seed_history` prints `inserted 6`, and running it again prints `inserted 0`.
- [ ] **Step 5: Commit.** `git add backend/scripts backend/tests/test_seed_history.py && git commit -m "feat(api): one-off seed of the existing history timeline"`

### Task 3: News article page

**Files:**
- Create: `frontend/src/pages/public/HabariDetail.tsx`, `frontend/src/pages/public/HabariDetail.test.tsx`
- Modify: `frontend/src/App.tsx` (route `/habari/:id` → `HabariDetail`), `frontend/src/i18n/locales/{sw,en}/pages.json` (`news.backToNews`, `news.notFound`, `news.loadError`, `news.by`)

**Interfaces:**
- Consumes: `useNewsItem(id: number)` from `hooks/useContent.ts`, `l()` from `utils/lang.ts`.
- `useNewsItem` must not fire for a non-numeric id: add an `enabled: Number.isInteger(id) && id > 0` option to that hook.

- [ ] **Step 1: Write the failing tests** (mock `../../services/content.service` with `vi.mock`; render with `renderWithProviders(<Routes><Route path="/habari/:id" element={<HabariDetail/>}/></Routes>, { route: '/habari/5' })`):
  - `shows title, author and full text with line breaks`: the content `"Aya ya kwanza\n\nAya ya pili"` is in one element whose class includes `whitespace-pre-line`; the title and author are visible.
  - `shows english fields when lang is en`.
  - `shows not found for a bad id`: route `/habari/abc` → the `news.notFound` text and a link to `/habari`; the service is never called.
  - `shows not found when the API returns 404`.
- [ ] **Step 2: Run them to see them fail.** `npm test -- HabariDetail` fails (module not found).
- [ ] **Step 3: Implement `HabariDetail`.** Copy the hero band from `Habari.tsx` (`pt-36 pb-20`, `bg-hero-gradient`, `section-container`, the `tag` with the category, `section-title` with the title, `divider-accent`). Below the title: date (`toLocaleDateString` with `sw-KE`/`en-GB`) and `news.by` + author. Then a `section` with `bg-section-gradient` and a `max-w-3xl` column holding the image (if any, `rounded-2xl`, `object-cover`) and a `card-base p-8` with the text (`whitespace-pre-line leading-relaxed`, colour `var(--color-muted)`). End with a `btn-outline` link back to `/habari`, labelled `news.backToNews`. Loading shows `card-base animate-pulse` blocks.
- [ ] **Step 4: Run all tests.** `npm test` passes, including parity and hardcoded-string checks.
- [ ] **Step 5: Commit.** `git add -A frontend/src && git commit -m "feat(site): full news article page"`

### Task 4: History and Leadership pages read from the API

**Files:**
- Modify: `frontend/src/services/content.service.ts` (`historyService`; `leadersService.list(params?: { include_drafts?: boolean })`), `frontend/src/hooks/useContent.ts`, `frontend/src/pages/public/Historia.tsx`, `frontend/src/pages/public/Utawala.tsx`, `frontend/src/i18n/locales/{sw,en}/pages.json` (`history.kinds.{founding,growth,leadership,achievement}`, `history.empty`)
- Test: `frontend/src/pages/public/Historia.test.tsx`, `frontend/src/pages/public/Utawala.test.tsx`

**Interfaces:**
- Produces `historyService` = `{ list(p?: { include_drafts?: boolean }): Promise<unknown[]>, create, update, remove }` (list hits `/history/` and returns a plain array).
- Produces hooks `useHistory(opts?: { includeDrafts?: boolean })`, `useCreateHistory()`, `useUpdateHistory(id: number)`, `useDeleteHistory()`, with query key `['history', includeDrafts]`; mutations invalidate `['history']`.
- Changes `useLeaders(opts?: { includeDrafts?: boolean })`, with query key `['leaders', includeDrafts]`; the existing leader mutations invalidate `['leaders']` (a prefix, so both lists refresh).

- [ ] **Step 1: Write the failing tests:**
  - `Historia renders milestones from the API in order`: the mock returns 1891 and 1964 → both titles appear, in that order.
  - `Historia shows the kind label in the page language`: `kind: 'founding'` → "Mwanzo" in sw, "Founding" in en; the raw text `founding` is absent.
  - `former leaders only on Historia`: leaders `[{is_former:true, name:'A'}, {is_former:false, name:'B'}]` → Historia shows A, not B.
  - `Historia hides the former leaders section when there are none`: no `history.formerLeaders` heading.
  - `Utawala excludes former leaders`: same data → Utawala shows B, not A.
- [ ] **Step 2: Run them to see them fail.** `npm test -- Historia Utawala` fails.
- [ ] **Step 3: Implement.** In `Historia.tsx` remove the `mockData` import. `TimelineItem` takes an API record: `year`, `l(m,'title',lang)`, `l(m,'description',lang)`, `TYPE_COLORS[m.kind] ?? TYPE_COLORS.growth`, and tag text `t('pages:history.kinds.' + kind)`. Keep every class, animation and the vertical line exactly as they are. While loading, show three `card-base h-32 animate-pulse` blocks; when the list is empty, show `history.empty` in the muted colour. The former-leaders section maps `leaders.filter(x => x.is_former)` with the current card markup (`l(leader,'role',lang)`, the first 100 characters of `bio`, the image in the circle when there is one), and is not rendered when that list is empty. In `Utawala.tsx`, use `leaders.filter(x => !x.is_former)` before picking `seniorLeader`.
- [ ] **Step 4: Run all tests.** `npm test` passes.
- [ ] **Step 5: Commit.** `git add -A frontend/src && git commit -m "feat(site): history timeline and former leaders from the admin"`

### Task 5: Admin: Historia section and the former-leader switch

**Files:**
- Create: `frontend/src/pages/admin/sections/HistoryAdmin.tsx`, `HistoryAdmin.test.tsx`; `frontend/src/pages/admin/sections/LeadersAdmin.test.tsx`
- Modify: `frontend/src/pages/admin/ContentEditor.tsx` (`case 'history'`), `frontend/src/App.tsx` (admin route `history`), `frontend/src/components/layout/AdminLayout.tsx` (nav item `{ icon: Landmark, label: 'Historia', path: '/admin/history' }` after Viongozi), `frontend/src/pages/admin/sections/LeadersAdmin.tsx`, `frontend/src/i18n/locales/{sw,en}/admin.json` (`history.*` keys used by `HistoryAdmin`)

**Interfaces:**
- Consumes: the history hooks from Task 4, plus `AdminShell` and `AdminModal` (`FormField`, `TextInput`, `SelectInput`, `BilingualRow`, `Toggle`, `ImageUpload`, `RowActions`) from `components/admin/`.
- `HistoryAdmin` uses `useHistory({ includeDrafts: true })`. The list is sorted by `year`; each row shows the year, `title_sw`, the kind label and a visible/hidden badge. The form fields are year (number, required), kind (`SelectInput` with the 4 labels), title and description (`BilingualRow`, description as `area`), image, sort_order, and `published` (`Toggle`, "show on website"). Saving with an empty year or `title_sw` shows a toast and does not send.
- `LeadersAdmin` uses `useLeaders({ includeDrafts: true })`, adds `is_former` to `EMPTY` and `openEdit`, adds a `Toggle` labelled `Kiongozi wa zamani – onyesha kwenye ukurasa wa Historia` (literal: the file is on the pending list), and shows a "Wa zamani" badge in the row for former leaders.

- [ ] **Step 1: Write the failing tests:**
  - `HistoryAdmin › lists entries sorted by year including hidden ones`: the mock list returns `[2000 visible, 1891 hidden]` → rows in the order 1891, 2000; the hidden one is marked hidden; `historyService.list` was called with `{ include_drafts: true }`.
  - `HistoryAdmin › saves a new entry with kind and published`: fill year 1950, kind Ukuaji, titles, descriptions, tick show-on-website, save → `create` called with `{ year: 1950, kind: 'growth', published: true, ... }`.
  - `HistoryAdmin › does not save without a year`.
  - `LeadersAdmin › lists hidden and former leaders`: the list is called with `{ include_drafts: true }`; an inactive leader and a former leader are both shown.
  - `LeadersAdmin › saves the former-leader switch`: open an existing leader, tick the switch, save → `update` body has `is_former: true`.
- [ ] **Step 2: Run them to see them fail.** `npm test -- HistoryAdmin LeadersAdmin` fails.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run all checks.** `npm test` passes and `npm run build` succeeds.
- [ ] **Step 5: Commit.** `git add -A frontend/src && git commit -m "feat(admin): Historia section and former-leader switch"`

### Task 6: Check it in the running app and update the old plan

**Files:**
- Modify: `docs/superpowers/plans/2026-11-28-friendly-admin-panel.md` (mark B7 as done early, with the extra `kind` column and revision `b7c8d9e0f1a2`; the B1/B6 migrations now chain from `b7c8d9e0f1a2`; D6 and D13 build on the `is_former` and `/history` delivered here; B1's `include_drafts` must reuse `get_optional_editor`)

- [ ] **Step 1: Run it.** `.claude/skills/run-churchwebsite/up.sh`, then `node .claude/skills/run-churchwebsite/driver.mjs <scratchpad>/after /historia /historia@390x844 /utawala /habari /habari/1 /admin/history /admin/leaders`. Expected: exit 0, no `ERRORS`, `habari-1` heading is the article title.
- [ ] **Step 2: Look at every PNG,** and compare `historia.png` with `<scratchpad>/before/historia.png`. The timeline looks the same; the kind tags are translated; the former-leaders section is gone.
- [ ] **Step 3: Admin round trip in the browser driver.** Using the driver's login, create one history entry and one former leader through the API with the admin token, check they appear on `/historia`, then delete them.
- [ ] **Step 4: Send the before and after screenshots to the owner** with SendUserFile.
- [ ] **Step 5: Commit the plan update.** `git commit -am "docs: record history/former-leader work done ahead of the admin plan"`
