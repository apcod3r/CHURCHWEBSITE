# Friendly Admin Panel and White Theme Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Media staff with no technical training can run the whole church website through a white, plain-language admin panel in Swahili or English. They write each item in one language, check the auto-filled other language, then publish.

**Architecture:**
- The backend gets these fixes and additions:
  - staff can list drafts
  - role checks
  - a two-language rule on publish
  - HTML cleaning
  - new tables for site settings and history
  - inbox endpoints
  - hero focus point and text position
  - photo compression
  - a swappable, HTML-aware translation service
- The frontend replaces the admin's building blocks once, under `components/admin/ui/` and `lib/`. Then every section is rebuilt on them, and the new screens are added.
- The public hero becomes one component, `HeroView`, used by both the home page and the admin preview.
- The public site is restyled white and reads contacts, links and live status from site settings.

**Tech Stack:**
- Backend: FastAPI 0.115, SQLAlchemy 2.0, Alembic, PostgreSQL 16, pytest, Pillow, nh3
- Frontend: React 19, Vite 8, Tailwind 4, TanStack Query 5, i18next, Tiptap 3, Vitest with Testing Library

**Spec:** `docs/superpowers/specs/2026-11-28-friendly-admin-panel-design.md`. Mockups are in `docs/superpowers/specs/mockups/`; numbers 2, 3, 5 and 6 are the approved direction.

## Done ahead of this plan (2026-11-30)

`docs/superpowers/plans/2026-11-30-news-article-history-leaders.md` shipped part of this plan early, in the current admin style. Later tasks build on it rather than redoing it:

- **B7 is done**, with one extra column, `kind` (`founding | growth | leadership | achievement`, default `growth`), which sets the timeline colour. Migration `b7c8d9e0f1a2` (down_revision `a1b2c3d4e5f6`) also added `leaders.is_former`. The 6 old timeline entries were seeded with `backend/scripts/seed_history.py`.
- **Migration chain:** B1's migration is now down_revision `b7c8d9e0f1a2` and must not add `leaders.is_former` again. B6 chains from B1 as before. B8's migration (`e4f5a6b7c8d9`) chains from B6's `c2d3e4f5a6b7`, because there is no separate B7 migration any more.
- **B1:** `get_optional_editor` already exists in `app/dependencies.py`, and `/leaders` and `/history` already filter by visibility, with `include_drafts` for staff. That version **ignores** `include_drafts` for a non-staff caller (the public list comes back) instead of returning 401. B1 should keep that behaviour, or change both endpoints and their tests together.
- **App startup no longer runs `create_all`;** tables come from Alembic only.
- **D6 and D13:** the current admin already has the former-leader switch and a Historia section (`sections/HistoryAdmin.tsx`, pinned to Swahili). Rebuild them on the new building blocks; the data stays.
- **E3:** `Historia` already reads `/history` and former leaders, and `Utawala` already leaves former leaders out. E3's remaining work is the history intro from site settings, plus Departments and Branches.
- **News article page:** `/habari/:id` is `pages/public/HabariDetail.tsx`. E4 restyles it with the other pages.

## Global Constraints

- **No mixed languages.** No screen, button, message or content may mix Swahili and English. Every user-visible string comes from i18next (namespaces `common`, `pages`, `admin`). The language is stored in localStorage key `kanisa-lang`, shared by the admin and the public site.
- **No technical words in the admin.** Banned: "slug", "URL", "API", "overlay", "sort_order", "backend", and raw category codes. Field labels describe the thing in everyday words, for example "Link to the YouTube live video".
- **Role labels.** Show "Head admin" / "Msimamizi Mkuu" for `super_admin` and `admin`, and "Media staff" / "Mhariri wa Media" for `editor`. `viewer` is never offered in the UI.
- **Colours,** taken verbatim from the approved mockup tokens:

  | Token | Value |
  |---|---|
  | brand (dark blue) | `#0a1f44` |
  | accent (purple) | `#6d28d9`; soft `#efe9fd` |
  | danger (red) | `#dc2626` |
  | page background | `#f4f6fb` |
  | panel | `#ffffff` |
  | panel-2 | `#eef1f8` |
  | line | `#e2e7f0` |
  | muted text | `#5b6b85` |
  | success | `#15803d`; soft `#e6f6ec` |
  | warning | `#b45309`; soft `#fdf3e1` |
  | sidebar background | `#0a1f44` |
  | sidebar text | `#dfe6f3` |
- **Undo.** A removal is sent to the server 10 000 ms after "Remove" unless Undo is pressed. If the tab closes first, nothing is deleted.
- **Photos** are resized so the longest side is at most 1920 px, at quality 80. JPEG is used unless the photo has transparency, in which case WebP is used. GIF is stored unchanged. SVG uploads are refused.
- **Publishing rule.** Making an item visible (`published` or `is_active`) requires both languages of every required pair. In the UI it also requires the "I have checked the … version" tick. Drafts may have one language.
- **Translation.** Translation goes through one backend module, `app/services/translation.py`. The MyMemory contact email comes from the `TRANSLATE_CONTACT_EMAIL` setting, which is empty by default.
- **Database changes** go through Alembic migrations only. Each schema-changing task adds one migration, chained from the previous one.
- **Dependencies.**
  - Allowed new backend packages: `Pillow`, `nh3`.
  - Allowed new frontend dev packages: `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`.
  - Nothing else: the disk has about 10 GB free.
- **Responsive layout.** Admin screens must work at 390 px width. The sidebar collapses into a menu button below 1024 px, and forms stack into one column.
- **Tools.**
  - Backend: run from `backend/` with `venv_linux/bin/...`.
  - Frontend: run from `frontend/` with `npm ...`.

## Review Focus

1. **The tick is stale after an edit.** If staff tick "I have checked the English version" and then change either language, the tick must clear. Otherwise an unchecked translation goes live. Test: `useBilingualForm` › `clears checked when any paired field changes` (Task C2).
2. **Translation fails or the daily limit runs out mid-form.** The form shows a plain sentence, keeps everything typed, and lets staff type the other language by hand. Test: `BilingualEditor` › `shows quota message and keeps fields editable on 429` (Task C4).
3. **The user removes an item, then moves to another admin page within 10 s.** The removal still happens, and Undo stays available on the new page. If the provider unmounts (tab closed), nothing is sent. Test: `UndoProvider` › `pending removal survives page change` and `unmount sends nothing` (Task C3).
4. **A rotated 4000×3000 phone photo with EXIF orientation.** It is stored upright, at most 1920 px, and well under the original size. Test: `test_compress_rotates_and_resizes` (Task B9).
5. **Media staff (role `editor`) edit the front page and use auto-translate.** Today both are admin-only, so the main users would get "not allowed". Tests: `test_editor_can_update_hero` (Task B8) and `test_editor_can_translate` (Task B10).

---

## Part P: Prerequisites

### Task P1: Make the project run again and commit the existing work

**Files:**
- Modify: `.gitignore`
- Modify: `backend/requirements.txt` (add `Pillow==11.0.0`, `nh3==0.2.18`)
- Modify: `backend/app/config.py` (add `TRANSLATE_CONTACT_EMAIL: str = ""`)

- [ ] **Step 1: Ask the owner to run the root-only commands.**
  - `! sudo apt install npm`
  - `! sudo -u postgres createdb -O churchdbadminuser churchdb_test`

  Expected: both commands exit 0.
- [ ] **Step 2: Rebuild the venv.**
  - Run: `cd backend && rm -rf venv_linux && python3.12 -m venv venv_linux && venv_linux/bin/pip install -r requirements.txt`
  - Expected: ends with "Successfully installed …"
- [ ] **Step 3: Migrate.**
  - Run: `cd backend && venv_linux/bin/alembic upgrade head && venv_linux/bin/alembic current`
  - Expected: `a1b2c3d4e5f6 (head)`
- [ ] **Step 4: Run the existing tests.**
  - Run: `cd backend && venv_linux/bin/pytest -q`
  - Expected: `9 passed`
- [ ] **Step 5: Check the frontend.**
  - Run: `cd frontend && npm install && npm run build && npm run lint`
  - Expected: the build succeeds. If lint errors already exist, list them in the commit message and do not fix them here.
- [ ] **Step 6: Update `.gitignore`.** Add `backend/venv_linux/`, `backend/.venv/`, `backend/media_uploads/` and `frontend/.env.production`, each on its own line.
- [ ] **Step 7: Commit the existing work.**

```bash
git add -A
git status --short | grep -E 'venv|\.env' && echo "STOP: secrets or venv staged"
git commit -m "chore: commit pending admin, hero and translate work; ignore venvs"
```

### Task P2: Backend test harness

> **Changed when built (2026-11-28):** the owner can't run `sudo` (they use Remote Control from a phone), so the tests use a `kanisa_test` schema inside `churchdb` instead of a `churchdb_test` database. The app's connection gets `search_path=kanisa_test` only, `public` is refused, and cleanup names the schema explicitly. Set `TEST_DATABASE_URL` to use a separate database later. See `backend/tests/conftest.py`.

**Files:**
- Create: `backend/tests/conftest.py`
- Create: `backend/tests/test_harness.py`

**Interfaces:**
- Produces these fixtures:
  - `db` (Session; every table is truncated after each test)
  - `client` (TestClient with `get_db` overridden; the cache is cleared after each test; the rate limiters are disabled)
  - `make_user(role: str = "editor", email: str | None = None) -> User`
  - `auth(role: str) -> dict[str, str]` returns `{"Authorization": "Bearer <access token>"}` for a fresh user with that role

- [ ] **Step 1: Write the failing test.**

```python
# backend/tests/test_harness.py
def test_client_uses_test_database(db):
    assert db.bind.url.database == "churchdb_test"

def test_auth_fixture_gives_editor_access(client, auth):
    r = client.get("/api/v1/auth/me", headers=auth("editor"))
    assert r.status_code == 200 and r.json()["role"] == "editor"
```

- [ ] **Step 2: Run it to see it fail.**
  - Run: `venv_linux/bin/pytest tests/test_harness.py -q`
  - Expected: errors with "fixture 'db' not found"
- [ ] **Step 3: Write `conftest.py`.**
  - Before importing `app`, set `os.environ["DATABASE_URL"]`. Use `TEST_DATABASE_URL` if it is set. Otherwise take `DATABASE_URL` from `backend/.env` (via `dotenv_values`) and replace the database name with `churchdb_test`.
  - Create the tables with `Base.metadata.create_all` once per session.
  - Truncate the tables with `TRUNCATE ... RESTART IDENTITY CASCADE` after each test.
  - Set `enabled = False` on `app.api.v1.endpoints.auth.limiter`, on `contact.limiter`, and on `app.state.limiter`.
- [ ] **Step 4: Run all tests.**
  - Run: `venv_linux/bin/pytest -q`
  - Expected: `11 passed`
- [ ] **Step 5: Commit.** `git commit -m "test: add backend test harness with churchdb_test"`

### Task P3: Frontend test harness and language checks

**Files:**
- Modify: `frontend/package.json` (add the devDependencies listed in Global Constraints; scripts `"test": "vitest run"`)
- Modify: `frontend/vite.config.ts` (add the `test` block: `environment: 'jsdom'`, `setupFiles: ['./src/test/setup.ts']`, `globals: true`)
- Create: `frontend/src/test/setup.ts`
- Create: `frontend/src/test/i18n-parity.test.ts`
- Create: `frontend/src/test/no-hardcoded-strings.test.ts`
- Create: `frontend/src/test/i18n-pending.json`
- Create: `frontend/src/test/renderWithProviders.tsx`
- Create: `frontend/src/i18n/locales/sw/admin.json`
- Create: `frontend/src/i18n/locales/en/admin.json`
- Modify: `frontend/src/i18n/index.ts` (register the `admin` namespace)

**Interfaces:**
- Produces:
  - `renderWithProviders(ui: ReactElement, opts?: { route?: string; lang?: 'sw' | 'en' })`. It wraps the UI in a QueryClient (no retries), a MemoryRouter, i18n set to `lang` (default `'sw'`), and `UndoProvider` once Task C3 exists.
  - `i18n-pending.json`: a JSON array of the `.tsx` paths, relative to `src/`, that still contain hardcoded text. Every later task that converts a file removes it from this list.

- [ ] **Step 1: Write the parity test.**

```ts
// frontend/src/test/i18n-parity.test.ts
import { flatKeys } from './flatKeys'
for (const ns of ['common', 'pages', 'admin']) {
  test(`${ns}: sw and en have the same keys`, async () => {
    const sw = (await import(`../i18n/locales/sw/${ns}.json`)).default
    const en = (await import(`../i18n/locales/en/${ns}.json`)).default
    expect(flatKeys(en).sort()).toEqual(flatKeys(sw).sort())
  })
}
```

- [ ] **Step 2: Write the hardcoded-string test.**
  - It reads every `.tsx` file under `src/pages` and `src/components`, skipping any path listed in `i18n-pending.json`.
  - It fails on JSX text matching `/>\s*[^<>{}\s][^<>{}]*[A-Za-z]{2,}[^<>{}]*</`.
  - It also fails on `(placeholder|title|alt|aria-label|label)="[^"]*[A-Za-z]{2,}[^"]*"`.
  - Allowlist, as an exported constant: `['WhatsApp', 'Facebook', 'YouTube', 'Instagram', 'FM']`.
  - Test: `test('no hardcoded user-visible text outside the pending list', ...)`. The failure message lists the file and the offending text.
- [ ] **Step 3: Fill the pending list.**
  - Run the string test.
  - Add every file it flags to `i18n-pending.json` so that it passes.
  - Add a second test, `test('pending list only names files that exist', ...)`.
- [ ] **Step 4: Run the tests.**
  - Run: `cd frontend && npm test`
  - Expected: everything passes. The parity test passes because `admin.json` starts as `{}` in both languages.
- [ ] **Step 5: Commit.** `git commit -m "test: add vitest, i18n parity and hardcoded-string checks"`

---

## Part B: Backend

### Task B1: Drafts visible to staff, stable ordering, new visibility flags

**Files:**
- Modify: `backend/app/crud/base.py`
- Modify: `backend/app/crud/__init__.py`
- Modify: `backend/app/crud/news.py`
- Modify: `backend/app/dependencies.py`
- Modify: these endpoints in `backend/app/api/v1/endpoints/`: `news.py`, `events.py`, `sermons.py`, `programs.py`, `gallery.py`, `leaders.py`, `branches.py`, `departments.py`
- Modify these models:
  - `department.py`: `is_active` Boolean, default True
  - `gallery.py`: `GalleryAlbum.published` Boolean, default False
  - `leader.py`: `is_former` Boolean, default False
  - `contact.py`: `PrayerRequest.is_read` Boolean, default False
- Modify the matching schemas.
- Create: `backend/alembic/versions/b1c2d3e4f5a6_visibility_flags.py` (down_revision `b7c8d9e0f1a2`; see "Done ahead of this plan" — `leaders.is_former` already exists). Existing rows get `server_default` true for `is_active` and `published`, and false for `is_former` and `is_read`.
- Test: `backend/tests/test_drafts.py`

**Interfaces:**
- Produces:
  - `CRUDBase(model, *, order_by: Sequence = (), visibility_field: str | None = None)`
  - `get_multi(db, *, skip=0, limit=20, visible_only=False, filters: Sequence = ()) -> tuple[list, int]`. It always applies `order_by`, then `model.id.desc()` as a tie-breaker.
  - `get_visible(db, id) -> Model | None`
  - `get_optional_user(...) -> User | None`, which uses `HTTPBearer(auto_error=False)`
  - `ensure_editor(user: User | None) -> User`, which raises 401 if the user is None and 403 if the role is below editor
  - Every list and detail endpoint above accepts the query param `include_drafts: bool = False`. With it, the endpoint requires `ensure_editor`, skips the cache, and returns all rows.

| Resource | visibility_field | order_by |
|---|---|---|
| news | `published` | `published_at desc nulls last` |
| events | `published` | `date asc` |
| sermons | `published` | `date desc` |
| programs | `published` | `id desc` |
| gallery | `published` | `date desc nulls last` |
| leaders | `is_active` | `sort_order asc` |
| branches | `is_active` | `name asc` |
| departments | `is_active` | `name_sw asc` |

- [ ] **Step 1: Write the failing tests.**

```python
# backend/tests/test_drafts.py
import pytest
RES = {"news": {...}, "events": {...}, "sermons": {...}, "programs": {...}, "gallery": {...}}
# a minimal valid payload per resource with published=False is written in the test file

@pytest.mark.parametrize("res", list(RES))
def test_public_list_hides_drafts(client, auth, res):
    client.post(f"/api/v1/{res}/", json=RES[res], headers=auth("editor"))
    assert client.get(f"/api/v1/{res}/").json()["total"] == 0

@pytest.mark.parametrize("res", list(RES))
def test_staff_list_shows_drafts(client, auth, res):
    client.post(f"/api/v1/{res}/", json=RES[res], headers=auth("editor"))
    r = client.get(f"/api/v1/{res}/?include_drafts=true", headers=auth("editor"))
    assert r.json()["total"] == 1

def test_include_drafts_needs_login(client):
    assert client.get("/api/v1/news/?include_drafts=true").status_code == 401

def test_staff_can_open_a_draft(client, auth): ...  # GET /news/{id}?include_drafts=true -> 200; without -> 404

def test_hidden_leader_not_public(client, auth): ...  # is_active False leader absent from GET /leaders/

def test_events_ordered_by_date(client, auth): ...  # create 3 published events out of order; list dates ascending
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_drafts.py -q`
  - Expected: failures, because drafts are listed publicly today and `include_drafts` is ignored.
- [ ] **Step 3: Implement.** Add the migration, the model and schema fields, the `CRUDBase` changes, `get_optional_user` and `ensure_editor`, and the endpoint parameters. `crud_news.get_published` becomes `get_multi(visible_only=True, filters=[...])`.
- [ ] **Step 4: Migrate and test.**
  - Run: `venv_linux/bin/alembic upgrade head && venv_linux/bin/pytest -q`
  - Expected: all tests pass.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): staff can list drafts; stable ordering; visibility flags"`

### Task B2: Two-language rule on publish, and HTML cleaning

**Files:**
- Create: `backend/app/core/bilingual.py`
- Create: `backend/app/core/html.py`
- Modify: the schemas for news, event, program, sermon, gallery, leader, branch and department. Each `*_sw` / `*_en` text field in a Create schema becomes `str = ""`. Rich fields use the `RichText` type.
- Modify: the create and update handlers of the same eight endpoint files
- Test: `backend/tests/test_bilingual.py`

**Interfaces:**
- Produces:
  - `assert_publishable(data: Mapping[str, Any], flag: str, pairs: Sequence[str]) -> None`. If `data[flag]` is truthy and any `f"{p}_sw"` or `f"{p}_en"` is blank after stripping HTML tags, it raises `HTTPException(422, detail={"code": "missing_translation", "fields": [...]})`. The `fields` list holds the missing pair names in the order given.
  - `assert_pair_complete(data, pairs) -> None`. For optional pairs: if one side is filled, the other must be too. Same error shape.
  - `clean_html(value: str) -> str`, using nh3. Allowed tags: `p br strong em h2 h3 ul ol li a img`. Allowed attributes: `a[href]`, `img[src alt]`. URL schemes: `http https mailto`; relative `/media/files/...` URLs are kept.
  - `RichText = Annotated[str, AfterValidator(clean_html)]`
- Required pairs:

  | Resource | Required pairs |
  |---|---|
  | News | `title`, `excerpt`, `content` |
  | Event | `title`, `description`, `location` |
  | Program | `title`, `description`, `schedule` |
  | Sermon | `title` (`series` is an optional pair) |
  | Album | `title` |
  | Leader | `role`, `bio` |
  | Branch | `location`, `service_time` |
  | Department | `name`, `description`, plus every activity's `activity` pair |

- Rich fields: `content_*` (news), `description_*` (event, program, department), `bio_*` (leader).
- On PATCH, validate the merged state: the existing row overlaid with the payload.

- [ ] **Step 1: Write the failing tests.**

```python
def test_draft_may_have_one_language(client, auth):
    r = client.post("/api/v1/news/", json={"title_sw": "Habari", "category": "general", "author": "Media",
                                           "published": False}, headers=auth("editor"))
    assert r.status_code == 200

def test_publish_needs_both_languages(client, auth):
    r = client.post("/api/v1/news/", json={"title_sw": "Habari", "excerpt_sw": "a", "content_sw": "<p>b</p>",
                                           "category": "general", "author": "Media", "published": True},
                    headers=auth("editor"))
    assert r.status_code == 422
    assert r.json()["detail"] == {"code": "missing_translation", "fields": ["title", "excerpt", "content"]}

def test_patch_checks_merged_state(client, auth): ...  # draft with sw only, PATCH {"published": true} -> 422

def test_empty_html_counts_as_missing(client, auth): ...  # content_en="<p></p>" -> "content" in fields

def test_leader_show_on_website_needs_both(client, auth): ...  # is_active True with bio_en "" -> 422

def test_script_tags_removed(client, auth):
    r = client.post(..., json={... "content_sw": "<p>Hi</p><script>alert(1)</script>", ...})
    assert "<script" not in r.json()["content_sw"]

def test_link_kept(client, auth): ...  # '<a href="https://x.org">x</a>' survives unchanged
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_bilingual.py -q`
  - Expected: failures, because the schemas reject missing `_en` fields and nothing checks the publish rule.
- [ ] **Step 3: Implement** the helpers and schema changes, and call them in the handlers.
- [ ] **Step 4: Run all tests.**
  - Run: `venv_linux/bin/pytest -q`
  - Expected: all pass. Update the B1 payloads if they need both languages.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): require both languages to publish; sanitise rich text"`

### Task B3: Accounts, including role checks and passwords

**Files:**
- Modify: `backend/app/core/rbac.py`
- Modify: `backend/app/schemas/user.py`
- Modify: `backend/app/api/v1/endpoints/users.py`
- Modify: `backend/app/api/v1/endpoints/auth.py`
- Test: `backend/tests/test_accounts.py`

**Interfaces:**
- Produces:
  - `Role = Literal["super_admin", "admin", "editor", "viewer"]`. `UserCreate.role: Role = "editor"` and `UserUpdate.role: Role | None`.
  - `can_manage(actor_role: str, target_role: str) -> bool`. `super_admin` may manage any role. `admin` may manage only `editor` and `viewer`. Everyone else may manage nothing.
  - `POST /users/{id}/reset-password`, body `{"new_password": str (min 8)}`, for admins only. Returns `{"detail": "ok"}`.
  - `POST /auth/change-password`, body `{"current_password": str, "new_password": str (min 8)}`, for any logged-in user. A wrong current password returns `400 {"code": "wrong_password"}`.
- The create, update, delete and reset endpoints call `can_manage` on both the target's current role and the requested role. A failure returns `403 {"code": "not_allowed"}`.

- [ ] **Step 1: Write the failing tests.**

```python
def test_admin_cannot_create_super_admin(client, auth):
    r = client.post("/api/v1/users/", json={"email": "x@y.tz", "name": "X", "password": "12345678",
                                            "role": "super_admin"}, headers=auth("admin"))
    assert r.status_code == 403

def test_unknown_role_rejected(client, auth): ...           # role "boss" -> 422
def test_admin_cannot_promote_editor_to_admin(client, auth, make_user): ...  # PATCH role admin -> 403
def test_super_admin_can_create_admin(client, auth): ...    # -> 200
def test_editor_cannot_list_users(client, auth): ...        # GET /users -> 403
def test_reset_password_lets_user_log_in(client, auth, make_user): ...
def test_change_own_password(client, auth): ...             # wrong current -> 400 code wrong_password; right -> 200
def test_password_too_short(client, auth): ...              # 7 chars -> 422
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_accounts.py -q`
  - Expected: failures.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `venv_linux/bin/pytest -q`
  - Expected: all pass.
- [ ] **Step 5: Commit.** `git commit -m "feat(api): validate roles, protect admin accounts, password reset and change"`

### Task B4: Photos can be added to and removed from an existing album

**Files:**
- Modify: `backend/app/schemas/gallery.py` (`GalleryAlbumUpdate.photos: list[PhotoSchema] | None = None`; `published` on Base, Update and Response)
- Modify: `backend/app/api/v1/endpoints/gallery.py`
- Test: `backend/tests/test_gallery.py`

- [ ] **Step 1: Write the failing tests.**
  - `test_patch_replaces_photos`: create an album with 1 photo, then PATCH with 2 photos. The response has 2 photos in `sort_order` order.
  - `test_patch_without_photos_keeps_them`: PATCH `{"title_sw": "Mpya"}` and the photo count is unchanged.
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_gallery.py -q`
  - Expected: fails, because the photo count stays at 1.
- [ ] **Step 3: Implement.** Copy the activities-replace pattern from `departments.py` `update_department`.
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "fix(api): album update saves photo changes"`

### Task B5: Inbox for messages and prayer requests

**Files:**
- Modify: `backend/app/api/v1/endpoints/contact.py`
- Modify: `backend/app/schemas/contact.py`
- Test: `backend/tests/test_inbox.py`

**Interfaces:**
- Produces:
  - `GET /contact/messages` and `GET /contact/prayers`, for editors and above (today they are admin-only), newest first.
  - `PATCH /contact/messages/{id}` with body `{"is_read": bool}`
  - `DELETE /contact/messages/{id}`
  - `PATCH /contact/prayers/{id}` with body `{"is_read": bool | None, "status": Literal["pending", "prayed"] | None}`
  - `DELETE /contact/prayers/{id}`
  - `GET /contact/unread-counts` returns `{"messages": int, "prayers": int}`
  - `PrayerRequestResponse` gains `is_read`.

- [ ] **Step 1: Write the failing tests.**
  - `test_editor_sees_messages_newest_first`
  - `test_mark_read_and_unread`
  - `test_delete_message`
  - `test_unread_counts`: 2 messages and 1 prayer, then mark one message read, gives `{"messages": 1, "prayers": 1}`
  - `test_public_cannot_list_prayers`: 401
  - `test_prayer_status_must_be_known`: `"done"` gives 422
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_inbox.py -q`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): inbox read/unread, delete, unread counts"`

### Task B6: Site settings

**Files:**
- Create: `backend/app/models/site_settings.py`
- Create: `backend/app/crud/site_settings.py`
- Create: `backend/app/schemas/site_settings.py`
- Create: `backend/app/api/v1/endpoints/site_settings.py`
- Modify: `backend/app/models/__init__.py`
- Modify: `backend/app/api/v1/router.py`
- Create: `backend/alembic/versions/c2d3e4f5a6b7_site_settings.py` (down_revision `b1c2d3e4f5a6`)
- Test: `backend/tests/test_site_settings.py`

**Interfaces:**
- Produces the table `site_settings` (a single row, `id=1`) with nullable columns:
  - `address_sw`, `address_en`
  - `phone_primary`, `phone_secondary`
  - `email_primary`, `email_secondary`
  - `whatsapp_number`
  - `office_hours_sw`, `office_hours_en`
  - `facebook_url`, `youtube_url`, `instagram_url`
  - `map_embed_url`
  - `live_tv_url`; `is_live` Boolean, default False
  - `radio_stream_url`
  - `schedule_sw`, `schedule_en`
  - `history_intro_sw`, `history_intro_en` (RichText)
- `get_site_settings(db) -> SiteSettings` creates the row on first read. `update_site_settings(db, data: dict) -> SiteSettings`.
- `GET /site-settings` is public and cached under the prefix `site-settings:`. `PUT /site-settings` is for editors and above and clears the cache.
- Validation:
  - URL fields must start with `https://` or `http://`.
  - `whatsapp_number` is digits only, 9–15 of them, after stripping spaces and `+`.
  - `map_embed_url` must start with `https://www.google.com/maps`.
  - Every bilingual pair goes through `assert_pair_complete`.
  - Failures return 422 with `{"code": "invalid_field", "field": name}`.

- [ ] **Step 1: Write the failing tests.**
  - `test_defaults_on_first_read`: `is_live` is False.
  - `test_editor_updates_live_switch`
  - `test_viewer_cannot_update`
  - `test_bad_link_rejected`: `facebook_url = "facebook"` gives 422 with field `facebook_url`.
  - `test_whatsapp_normalised`: `"+255 754 000 001"` is stored as `"255754000001"`.
  - `test_office_hours_needs_both_languages`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_site_settings.py -q`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Migrate and test.**
  - Run: `venv_linux/bin/alembic upgrade head && venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): site settings for contacts, links, live and radio"`

### Task B7: History milestones — DONE 2026-11-30 (see "Done ahead of this plan")

**Files:**
- Create: `backend/app/models/history.py`, with model `HistoryMilestone` and table `history_milestones`. Columns: `year` Integer (required), `title_sw`, `title_en`, `description_sw`, `description_en` (RichText), `image`, `sort_order` (Integer, default 0), `published` (Boolean, default False).
- Create: `backend/app/schemas/history.py`
- Create: `backend/app/api/v1/endpoints/history.py`
- Modify: `backend/app/crud/__init__.py` (`crud_history = CRUDBase(HistoryMilestone, order_by=(sort_order asc, year asc), visibility_field="published")`)
- Modify: `backend/app/api/v1/router.py`
- Modify: `backend/app/models/__init__.py`
- Create: `backend/alembic/versions/d3e4f5a6b7c8_history.py` (down_revision `c2d3e4f5a6b7`)
- Test: `backend/tests/test_history.py`

**Interfaces:**
- Produces `/history` with list, get, create, PATCH and delete. It behaves exactly like `/events`, including `include_drafts` and `assert_publishable` with the pairs `title` and `description`.

- [ ] **Step 1: Write the failing tests.**
  - `test_public_history_in_order`: years 1960, 1891 and 2000 with `sort_order` 0 come back as 1891, 1960, 2000.
  - `test_history_draft_hidden`
  - `test_history_publish_needs_both`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_history.py -q`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Migrate and test.**
  - Run: `venv_linux/bin/alembic upgrade head && venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): history milestones"`

### Task B8: Hero focus point, text position, and access for media staff

**Files:**
- Modify: `backend/app/models/hero_settings.py` (add `text_position` String(10), default `"left"`)
- Modify: `backend/app/crud/hero.py`
- Modify: `backend/app/api/v1/endpoints/hero.py`
- Create: `backend/alembic/versions/e4f5a6b7c8d9_hero_focus_position.py` (down_revision `c2d3e4f5a6b7`). It adds `text_position`, and rewrites each `bg_images` JSON list of strings into `[{"url": u, "focus_x": 50, "focus_y": 50}]`. Its downgrade reverses this.
- Test: `backend/tests/test_hero.py`

**Interfaces:**
- Produces:
  - `HeroImage(BaseModel)` with `url: str`, `focus_x: float` (`ge=0, le=100`, default 50) and `focus_y: float` (same bounds, default 50).
  - `HeroSettingsIn.bg_images: list[HeroImage] | None`
  - `text_position: Literal["left", "center", "right"] | None`
  - `overlay_opacity: float | None` with `ge=0, le=0.95`
  - `GET /hero` returns `bg_images` as a list of objects, not a string.
- `PUT /hero`, the image endpoints and the verse writes require `get_current_editor` (today they require admin).
- `PUT /hero` runs `assert_pair_complete` on `church_name`, `tagline`, `subtitle`, `btn1_label` and `btn2_label`. The hero is always live, so the pairs must be complete.
- `POST /hero/images` appends `{"url": url, "focus_x": 50, "focus_y": 50}`.

- [ ] **Step 1: Write the failing tests.**
  - `test_editor_can_update_hero`: PUT `{"text_position": "right"}` with `auth("editor")` returns 200, and a following GET shows `"right"`.
  - `test_focus_saved`: PUT `bg_images=[{"url": "/media/files/a.jpg", "focus_x": 20, "focus_y": 70}]`, then GET returns the same.
  - `test_focus_out_of_range`: `focus_x` 120 gives 422.
  - `test_upload_appends_centered_image`: upload a 10×10 PNG made with Pillow; the last item has `focus_x == 50`.
  - `test_hero_text_needs_both_languages`: `{"tagline_en": ""}` while `tagline_sw` is set gives 422.
  - `test_migration_converts_strings`: run the migration's pure function `convert_images('["/a.jpg"]')`; it returns `'[{"url": "/a.jpg", "focus_x": 50, "focus_y": 50}]'`.
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_hero.py -q`
- [ ] **Step 3: Implement.** Expose the pure converter as `convert_images(raw: str | None) -> str` in the migration module, and import it in the test by file path.
- [ ] **Step 4: Migrate and test.**
  - Run: `venv_linux/bin/alembic upgrade head && venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): hero focus point, text position; media staff can edit hero"`

### Task B9: Photos are compressed on upload

**Files:**
- Create: `backend/app/utils/images.py`
- Modify: `backend/app/api/v1/endpoints/media.py` (compress images; remove `image/svg+xml` from `ALLOWED_TYPES`)
- Modify: `backend/app/api/v1/endpoints/hero.py` (compress in `upload_hero_image`)
- Test: `backend/tests/test_images.py`

**Interfaces:**
- Produces `compress_image(data: bytes, content_type: str) -> tuple[bytes, str]`, which returns the bytes and the file extension, including the dot.
  - JPEG, PNG and WebP: apply `ImageOps.exif_transpose`, then resize to at most 1920 px on the longest side (aspect kept, never upscaled). Save as `.jpg` at quality 80 with progressive encoding, or as `.webp` at quality 80 if the image has alpha. EXIF is stripped.
  - GIF is returned unchanged with `.gif`.
- The upload response keeps its shape: `{filename, url, size}`.

- [ ] **Step 1: Write the failing tests.**
  - `test_compress_rotates_and_resizes`: make a 4000×3000 JPEG with EXIF orientation 6. The result opens as 1440×1920, and its size is smaller than the input.
  - `test_small_image_not_upscaled`: 800×600 stays 800×600.
  - `test_png_with_alpha_becomes_webp`
  - `test_svg_upload_refused`: POST `/media/upload` with `image/svg+xml` gives 400.
  - `test_upload_returns_jpg_url`: upload a PNG without alpha; the `url` ends in `.jpg`.
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_images.py -q`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): resize and compress uploaded photos; refuse SVG"`

### Task B10: Translation service

**Files:**
- Create: `backend/app/services/__init__.py`
- Create: `backend/app/services/translation.py`
- Modify: `backend/app/api/v1/endpoints/translate.py`
- Test: `backend/tests/test_translation.py`

**Interfaces:**
- Produces:
  - `class TranslationError(Exception)` with `code: Literal["unavailable", "quota"]`.
  - `split_chunks(text: str, max_len: int = 450) -> list[str]`. It splits at sentence ends (`. ! ?` followed by a space), then at spaces, never inside a word. Joining the chunks gives back the original text.
  - `async translate_text(text: str, source: str, target: str) -> str`. It keeps leading and trailing whitespace and calls `_provider` once per chunk.
  - `async translate_html(html: str, source: str, target: str) -> str`. It parses with `html.parser.HTMLParser`, translates only non-blank text nodes, and re-emits tags and attributes unchanged.
  - `async _provider(text, source, target) -> str`, the single swap point. It is MyMemory: `GET https://api.mymemory.translated.net/get` with params `q`, `langpair`, and `de` when `settings.TRANSLATE_CONTACT_EMAIL` is set.
    - It raises `TranslationError("quota")` on HTTP 429, on `responseStatus == 429`, or when the text contains `"MYMEMORY WARNING"`.
    - It raises `TranslationError("unavailable")` on any other failure.
  - Endpoint `POST /translate`, for editors and above.
    - Body: `{"text": str, "source": "sw" | "en", "target": "sw" | "en", "format": "text" | "html" = "text"}`, with `text` at most 10 000 characters.
    - Errors: `429 {"code": "translation_quota"}` and `503 {"code": "translation_unavailable"}`.

- [ ] **Step 1: Write the failing tests.** Monkeypatch `translation._provider` with an async fake that upper-cases its input.

```python
async def test_html_tags_kept(monkeypatch):
    monkeypatch.setattr(translation, "_provider", fake_upper)
    out = await translation.translate_html('<p><strong>Habari</strong> njema <a href="/x">hapa</a></p>', "sw", "en")
    assert out == '<p><strong>HABARI</strong> NJEMA <a href="/x">HAPA</a></p>'

def test_split_chunks_roundtrip():
    text = ("Sentensi moja. " * 80).strip()
    chunks = translation.split_chunks(text, 450)
    assert all(len(c) <= 450 for c in chunks) and "".join(chunks) == text

async def test_contact_email_sent(monkeypatch): ...  # patch httpx transport; assert params["de"] == configured email
async def test_quota_warning_maps_to_quota(monkeypatch): ...  # provider text "MYMEMORY WARNING..." -> TranslationError("quota")
def test_editor_can_translate(client, auth, monkeypatch): ...  # 200 with auth("editor")
def test_quota_returns_429_code(client, auth, monkeypatch): ...  # detail == {"code": "translation_quota"}
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `venv_linux/bin/pytest tests/test_translation.py -q`
  - Expected: ImportError.
- [ ] **Step 3: Implement.** Mark the async tests with `pytest.mark.asyncio`; pytest-asyncio is already a dependency.
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `venv_linux/bin/pytest -q`
- [ ] **Step 5: Commit.** `git commit -m "feat(api): HTML-aware translation service with contact email and clear errors"`

---

## Part C: Admin foundation

### Task C1: White theme, admin language switch, and plain error messages

**Files:**
- Modify: `frontend/src/styles/globals.css`. Add the semantic tokens from Global Constraints as `--c-bg`, `--c-panel`, `--c-panel2`, `--c-line`, `--c-ink`, `--c-muted`, `--c-brand`, `--c-accent`, `--c-accent-soft`, `--c-danger`, `--c-success`, `--c-success-soft`, `--c-warning`, `--c-warning-soft`, `--c-side`, `--c-sidetext`. Add the admin utility classes `.a-btn`, `.a-btn-primary`, `.a-btn-danger`, `.a-card`, `.a-input`, `.a-pill-live`, `.a-pill-draft`, copying the sizes from the mockup `style.css`: buttons padding 11px 18px, radius 10px, font 15px.
- Modify: `frontend/src/i18n/locales/{sw,en}/admin.json`. Add the `errors.*`, `common.*` (save, cancel, remove, undo, edit, add, search, yes, no) and `roles.*` keys.
- Create: `frontend/src/lib/friendlyError.ts`
- Create: `frontend/src/components/admin/LanguageSwitch.tsx`
- Test: `frontend/src/lib/friendlyError.test.ts`
- Test: `frontend/src/components/admin/LanguageSwitch.test.tsx`

**Interfaces:**
- Produces `friendlyErrorKey(err: unknown): string`, which returns an i18n key in the `admin` namespace:

  | Condition | Key |
  |---|---|
  | no response (network) | `errors.offline` |
  | 401 | `errors.signedOut` |
  | 403 | `errors.notAllowed` |
  | 413 | `errors.fileTooBig` |
  | 422 with `detail.code === "missing_translation"` | `errors.missingTranslation` |
  | 429 with `detail.code === "translation_quota"` | `errors.translateQuota` |
  | 503 with `detail.code === "translation_unavailable"` | `errors.translateDown` |
  | 400 with `detail.code === "wrong_password"` | `errors.wrongPassword` |
  | anything else | `errors.generic` |

- Produces `<LanguageSwitch />`, a two-segment pill showing `Kiswahili | English`. Language names are allowed: each is written in its own language. It calls `i18n.changeLanguage`.

- [ ] **Step 1: Write the failing tests.** Add one `friendlyErrorKey` test per table row, using axios-shaped error objects. The `LanguageSwitch` test clicks English and expects `i18n.language === 'en'` and `localStorage['kanisa-lang'] === 'en'`.
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `cd frontend && npx vitest run src/lib src/components/admin/LanguageSwitch.test.tsx`
- [ ] **Step 3: Implement.** Error sentences must name no technical term. For example, `errors.offline` in English is "We could not reach the website. Check your internet and try again." Write the Swahili equivalent.
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): white theme tokens, language switch, plain error messages"`

### Task C2: The one-language writing rules

**Files:**
- Create: `frontend/src/lib/bilingual.ts`
- Create: `frontend/src/hooks/useBilingualForm.ts`
- Test: `frontend/src/lib/bilingual.test.ts`
- Test: `frontend/src/hooks/useBilingualForm.test.tsx`

**Interfaces:**
- Produces from `bilingual.ts`:
  - `type Lang = 'sw' | 'en'`
  - `otherLang(l: Lang): Lang`
  - `type PairSpec = { name: string; labelKey: string; kind: 'line' | 'text' | 'rich'; required?: boolean }`
  - `isBlank(v: unknown): boolean`. It strips HTML tags and `&nbsp;`, then trims.
  - `missingPairs(values: Record<string, unknown>, pairs: PairSpec[]): string[]`. It checks required pairs and any pair with one side filled.
  - `canPublish(values, pairs, checked: boolean): { ok: boolean; reason: 'missing' | 'unchecked' | null; missing: string[] }`
- Produces `useBilingualForm<T extends Record<string, unknown>>(initial: T, pairs: PairSpec[], opts?: { translate?: (text: string, from: Lang, to: Lang, format: 'text' | 'html') => Promise<string> })`, returning:
  - `values: T`
  - `set(name: keyof T, value: unknown): void`
  - `writeLang: Lang`
  - `setWriteLang(l: Lang): void`
  - `checked: boolean`
  - `setChecked(b: boolean): void`
  - `translating: Set<string>`
  - `translateError: string | null` (an i18n key)
  - `fillOther(pairName: string): Promise<void>`
  - `publishState: ReturnType<typeof canPublish>`
- Behaviour:
  - `writeLang` starts as the current UI language.
  - `fillOther` translates `<name>_<writeLang>` into `<name>_<other>`. It does so only if the other side is blank or still equals the last auto-filled text. `kind: 'rich'` uses format `'html'`.
  - Any `set` on a paired field clears `checked`.
  - On error, `translateError` is set from `friendlyErrorKey` and no field changes.
  - The default `translate` posts to `/translate`.

- [ ] **Step 1: Write the failing tests.**

```ts
test('canPublish needs both sides and the tick', () => {
  const pairs = [{ name: 'title', labelKey: 'x', kind: 'line', required: true }] as PairSpec[]
  expect(canPublish({ title_sw: 'A', title_en: '' }, pairs, true)).toEqual({ ok: false, reason: 'missing', missing: ['title'] })
  expect(canPublish({ title_sw: 'A', title_en: 'B' }, pairs, false).reason).toBe('unchecked')
  expect(canPublish({ title_sw: 'A', title_en: 'B' }, pairs, true).ok).toBe(true)
})
test('empty paragraph counts as blank', () => expect(isBlank('<p>&nbsp;</p>')).toBe(true))
test('clears checked when any paired field changes', ...)        // setChecked(true); set('title_en','x') -> checked false
test('fillOther writes translation into the other language', ...) // fake translate returns 'EN'
test('fillOther does not overwrite text staff typed', ...)        // title_en edited by hand -> fake not called
test('translate failure sets translateError and keeps values', ...) // fake rejects with 429 quota -> 'errors.translateQuota'
test('rich fields are translated as html', ...)                   // fake receives format 'html'
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/lib/bilingual.test.ts src/hooks/useBilingualForm.test.tsx`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): one-language writing rules and form hook"`

### Task C3: Undo for removals, and a plain confirmation dialog

**Files:**
- Create: `frontend/src/lib/undo.tsx`
- Create: `frontend/src/components/admin/ui/ConfirmDialog.tsx`
- Test: `frontend/src/lib/undo.test.tsx`
- Test: `frontend/src/components/admin/ui/ConfirmDialog.test.tsx`

**Interfaces:**
- Produces:
  - `UNDO_DELAY_MS = 10_000`
  - `<UndoProvider>`. It renders the bottom bar "‹label› removed · Undo" (mockup 2) for the most recent pending removal.
  - `useUndoableRemove(): { remove(opts: { key: string; label: string; run: () => Promise<void>; onDone?: () => void }): void; isPending(key: string): boolean }`.
    - `run` is called after `UNDO_DELAY_MS`.
    - Undo cancels the timer.
    - If `run` fails, the item reappears and a toast shows the `friendlyErrorKey` sentence.
    - On provider unmount, all timers are cleared and nothing runs.
  - `<ConfirmDialog open title body confirmLabel onConfirm onCancel tone="danger" | "normal">`, built on `@radix-ui/react-dialog`. Its buttons are labelled in words.
- `renderWithProviders` (Task P3) now wraps the UI in `UndoProvider`.

- [ ] **Step 1: Write the failing tests** with `vi.useFakeTimers()`.
  - `hides the row at once and calls run after 10 s`: `isPending` is true; `run` has not been called at 9 999 ms and has been called once at 10 000 ms.
  - `undo cancels`
  - `pending removal survives page change`: render the provider with a router and two pages; remove on page A, navigate to page B. The bar is still visible and `run` fires at 10 s.
  - `unmount sends nothing`
  - `failed run brings the item back`
  - `ConfirmDialog calls onConfirm only from the labelled button`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/lib/undo.test.tsx src/components/admin/ui/ConfirmDialog.test.tsx`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): delayed removal with undo and a plain confirm dialog"`

### Task C4: Shared form and list building blocks

**Files:** create the following, each with its responsibility.

| File | Responsibility |
|---|---|
| `components/admin/ui/ListPage.tsx` | Title, help line, big "+ Add", status tabs, search, and the loading, empty and error states (mockup 2) |
| `components/admin/ui/ItemRow.tsx` | Thumbnail, title, meta, `StatusPill`, and Edit and Remove buttons labelled in words |
| `components/admin/ui/StatusPill.tsx` | `status: 'live' \| 'draft' \| 'hidden' \| 'featured'` |
| `components/admin/ui/Field.tsx` | Label, help text, and error under the input |
| `components/admin/ui/inputs.tsx` | `TextInput`, `TextArea`, `Select`, `Switch`, `DateInput`, `TimeInput` |
| `components/admin/ui/ImagePicker.tsx` | Drag-and-drop or tap to pick, preview, "Change photo" / "Remove photo"; uses `mediaService.upload` |
| `components/admin/ui/RichTextEditor.tsx` | Tiptap: StarterKit limited to bold, italic, heading (levels 2 and 3), bulletList, orderedList; plus Link and Image (upload via `mediaService.upload`). Toolbar buttons labelled in words. |
| `components/admin/ui/BilingualEditor.tsx` | The mockup 3 flow: "I am writing in" choice, the fields in `writeLang`, the other language shown beside them (stacked on phones) with a "Fill in automatically" button per field, and the "I have checked the … version" tick |
| `components/admin/ui/PublishBar.tsx` | The "Who can see this?" choice (`Only staff (draft)` / `Everyone on the website`), "Save draft" and "Publish now". "Publish now" is disabled while `publishState.ok` is false, with the reason shown in words, and the missing fields listed by their labels. |
| `components/admin/ui/FormPage.tsx` | Full-page form layout with numbered sections (`<FormSection n={1} titleKey=...>`) |
| `components/admin/ui/FormModal.tsx` | The same, in a dialog, for short forms |

- Test: `frontend/src/components/admin/ui/*.test.tsx`
- Delete `components/admin/AdminShell.tsx` and `AdminModal.tsx` only in Task D8, after the last section stops importing them.

**Interfaces:**
- Consumes: `useBilingualForm` (C2), `useUndoableRemove` (C3), `friendlyErrorKey` (C1).
- Produces these props:
  - `ListPage`: `{ titleKey, helpKey, addLabelKey, onAdd, tabs?: { key: 'all' | 'live' | 'draft'; count: number }[], tab, onTab, search, onSearch, isLoading, error, isEmpty, children }`
  - `ItemRow`: `{ image?: string; title: string; meta?: string; status: StatusPillProps['status']; onEdit(): void; onRemove(): void }`
  - `BilingualEditor`: `{ form: ReturnType<typeof useBilingualForm>; pairs: PairSpec[] }`
  - `PublishBar`: `{ form; visibleField: 'published' | 'is_active'; onSave(visible: boolean): Promise<void>; saving: boolean }`

- [ ] **Step 1: Write the failing tests.**
  - `ListPage shows help line and Add button`
  - `ItemRow buttons are labelled in words`: `getByRole('button', { name: /hariri/i })` in sw.
  - `BilingualEditor shows quota message and keeps fields editable on 429`
  - `BilingualEditor in en shows no Swahili interface words`: render with lang `en` and assert no text node matches any value in `sw/admin.json`.
  - `PublishBar disables Publish and names missing fields`
  - `PublishBar Save draft sends visible=false`
  - `RichTextEditor toolbar has only bold, italic, heading, list, link, photo`
  - `ImagePicker uploads and shows preview`, with `mediaService.upload` mocked
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/components/admin/ui`
- [ ] **Step 3: Implement.** Copy the visual sizes from the mockup `style.css` (the light theme) into Tailwind classes or the `.a-*` utilities from C1. Add every string to `admin.json` in both languages.
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test && npm run lint`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): shared list, form, bilingual editor, rich text and photo picker"`

### Task C5: Admin data layer

**Files:**
- Modify: `frontend/src/services/content.service.ts`
- Create: `frontend/src/hooks/useAdmin.ts`
- Modify: `frontend/src/types/index.ts`
- Test: `frontend/src/hooks/useAdmin.test.tsx`

**Interfaces:**
- Produces:
  - `type AdminResource = 'news' | 'events' | 'sermons' | 'programs' | 'gallery' | 'leaders' | 'branches' | 'departments' | 'history'`
  - `adminService.list<T>(r: AdminResource): Promise<T[]>`. It always sends `include_drafts=true` and `per_page=50`, and fetches every page. It normalises both the paginated and the plain-array responses to `T[]`.
  - `adminService.get<T>(r, id)`
  - `adminService.save<T>(r, id: number | null, body)`, which POSTs when `id` is null and PATCHes otherwise
  - `adminService.remove(r, id)`
  - Hooks: `useAdminList<T>(r)`, `useAdminItem<T>(r, id | null)`, `useSaveItem<T>(r)` and `useRemoveItem(r)`. Saving or removing invalidates both `['admin', r]` and the public key for `r`.
  - Also: `inboxService` (list, setRead, setPrayerStatus, remove, unreadCounts), `siteSettingsService` (get, update), `usersService.resetPassword(id, pw)`, `authService.changePassword(current, next)`, and the hooks `useInbox(kind: 'messages' | 'prayers')`, `useUnreadCounts()` (refetch every 60 s), `useSiteSettings()` and `useSaveSiteSettings()`.
  - Types: `HeroImage { url: string; focus_x: number; focus_y: number }`, `TextPosition = 'left' | 'center' | 'right'`, `HeroSettings`, `SiteSettings`, `HistoryMilestone`, `Department`, `InboxMessage`, `PrayerRequest`. Fields mirror the backend schemas from Part B.

- [ ] **Step 1: Write the failing tests.**
  - `list sends include_drafts and merges pages`: axios mocked so page 1 returns `pages: 2`.
  - `save posts when id is null and patches otherwise`
  - `useSaveItem invalidates admin and public keys`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/hooks/useAdmin.test.tsx`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): generic admin data layer and new service calls"`

### Task C6: Admin layout and routes

**Files:**
- Modify: `frontend/src/components/layout/AdminLayout.tsx` (rewrite)
- Modify: `frontend/src/App.tsx` (admin routes)
- Modify: `frontend/src/pages/admin/ContentEditor.tsx` (remove it once routes point at the sections directly)
- Create: `frontend/src/components/admin/ProfileMenu.tsx` (name, role label, "Change my password" in a `FormModal`, "Sign out")
- Modify: `frontend/src/pages/admin/Login.tsx` (white, i18n, `friendlyErrorKey`)
- Test: `frontend/src/components/layout/AdminLayout.test.tsx`

**Interfaces:**
- Sidebar groups and paths, in this order:

  | Group | Items |
  |---|---|
  | `nav.groups.content` | `/admin`, `/admin/news`, `/admin/events`, `/admin/programs`, `/admin/sermons`, `/admin/photos`, `/admin/live` |
  | `nav.groups.church` | `/admin/departments`, `/admin/branches`, `/admin/leaders`, `/admin/history`, `/admin/front-page` |
  | `nav.groups.messages` | `/admin/messages`, `/admin/prayers` (each shows its `useUnreadCounts` number) |
  | `nav.groups.system` | `/admin/settings`, `/admin/users` (Users only when the role is `admin` or `super_admin`) |

- Programs is not in the spec's list. It stays, because the public "Programu na Miradi" page needs it. This is my call; see the handoff note.
- Form routes: `/admin/news/new` and `/admin/news/:id` are full pages. Every other resource uses `FormModal` on its list route. `/admin/live` renders `SettingsPage` with `section="live"`.
- The top bar has a greeting with the user's name, `LanguageSwitch` and `ProfileMenu`. `UndoProvider` wraps the `<Outlet />`.
- Below 1024 px the sidebar is hidden behind a menu button with an accessible label from i18n.
- Until their tasks land, routes may render a small "coming soon" component written with i18n. Each D task replaces its own route.

- [ ] **Step 1: Write the failing tests.**
  - `editor does not see Users`
  - `admin sees Users`
  - `unread counts shown next to Messages`
  - `menu button opens the sidebar on narrow screens`: set `window.innerWidth = 390` and dispatch resize.
  - `change password shows wrong-password sentence`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/components/layout/AdminLayout.test.tsx`
- [ ] **Step 3: Implement.** Remove `AdminLayout.tsx` and `Login.tsx` from `i18n-pending.json`.
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test && npm run build`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): grouped white sidebar, profile menu, phone layout, new routes"`

---

## Part D: Sections

Every section task follows the same pattern and the same definition of done:
- it uses `ListPage`, `ItemRow` and `useAdminList`
- removal goes through `useUndoableRemove` after `ConfirmDialog`
- forms use `useBilingualForm`, `BilingualEditor` and `PublishBar`
- all text is in `admin.json` (sw and en)
- the file leaves `i18n-pending.json`
- `npm test && npm run lint` passes

Each test file is `pages/admin/sections/<Name>.test.tsx` and mocks `adminService`.

### Task D1: News, the reference section, with full-page form

**Files:**
- Modify: `frontend/src/pages/admin/sections/NewsAdmin.tsx` (the list)
- Create: `frontend/src/pages/admin/sections/NewsForm.tsx` (the full page; mockup 3)
- Test: `frontend/src/pages/admin/sections/NewsAdmin.test.tsx`

**Interfaces:**
- News pairs: `title` (line, required), `excerpt` (text, required, labelled "Short summary shown on the news list"), `content` (rich, required).
- Other fields: `image` (ImagePicker), `category` (a Select with fixed values `general`, `announcement`, `event`, `mission`, `youth`, labelled through `admin:categories.news.*`), `author`, `published_at` (defaults to today), `featured` (Switch, "Show at the top of the home page").

- [ ] **Step 1: Write the failing tests.**
  - `draft appears with "Not published yet" pill`
  - `tabs filter live and draft`
  - `search matches title in the current language`
  - `remove hides row and shows undo bar`
  - `publish blocked until English is filled and ticked`
  - `save draft with Swahili only succeeds`
- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/pages/admin/sections/NewsAdmin.test.tsx`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run the tests to see them pass.**
  - Run: `npm test && npm run lint`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): rebuild News on the new pattern"`

### Task D2: Events
- **Files:** `sections/EventsAdmin.tsx` (list and `FormModal`), `EventsAdmin.test.tsx`
- **Pairs:** `title` (line), `description` (rich), `location` (line), all required.
- **Other fields:** `date`, `time`, `image`, `category` (fixed values `service`, `conference`, `youth`, `women`, `choir`, `other`), `featured`.
- **Tests:**
  - `past events show "Already happened" meta`
  - `publish needs both languages`
  - `remove with undo`
- [ ] Write the failing tests, then run `npx vitest run src/pages/admin/sections/EventsAdmin.test.tsx` and confirm they fail.
- [ ] Implement, then run `npm test && npm run lint` and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): rebuild Events"`

### Task D3: Sermons (replaces "Media")
- **Files:** rename `sections/MediaAdmin.tsx` to `sections/SermonsAdmin.tsx`; create `SermonsAdmin.test.tsx`.
- **Pairs:** `title` (required), `series` (optional).
- **Other fields:** `preacher`, `date`, `scripture`, `thumbnail` (ImagePicker), `video_url`, `audio_url`, `featured`.
  - `video_url` is labelled "Link to the YouTube or Facebook video".
  - `audio_url` uses an MP3-only picker: `accept="audio/mpeg"`, through `mediaService.upload`.
- **Interfaces:** produces `videoEmbedUrl(link: string): string | null` in `frontend/src/lib/video.ts`. It accepts youtube.com/watch, youtu.be, youtube.com/live and facebook.com/…/videos/… links. It returns null for anything else. The form shows the embed when it is non-null, and a plain "This link is not a YouTube or Facebook video" sentence otherwise.
- **Tests:**
  - `videoEmbedUrl` cases: 4 valid shapes and 2 invalid
  - `form shows preview for a YouTube link`
  - `audio picker refuses non-MP3`
- [ ] Write the failing tests, then run `npx vitest run src/lib/video.test.ts src/pages/admin/sections/SermonsAdmin.test.tsx` and confirm they fail.
- [ ] Implement, then run `npm test && npm run lint` and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Sermons with video link preview and MP3 upload"`

### Task D4: Programs
- **Files:** `sections/ProgramsAdmin.tsx`, `ProgramsAdmin.test.tsx`
- **Pairs:** `title`, `description` (rich), `schedule`, all required.
- **Other fields:** `leader`, `image`, `category` (fixed values `ministry`, `project`, `education`, `health`, `other`), `featured`.
- **Tests:**
  - `publish needs both languages`
  - `remove with undo`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): rebuild Programs"`

### Task D5: Photos (albums)
- **Files:** `sections/GalleryAdmin.tsx` becomes `sections/PhotosAdmin.tsx`; create `PhotosAdmin.test.tsx`.
- **Pairs:** `title` (required), `description` (optional).
- **Other fields:** `date`, `category` (fixed values `worship`, `events`, `youth`, `projects`, `other`), and `cover_image`, which is picked from the album's photos.
- **The photo grid inside the form:**
  - "Add photos" accepts several files and uploads them one by one, showing progress.
  - Each photo has a "Remove" button, and up and down buttons to reorder. There is no drag-and-drop, to keep it simple on phones.
  - The optional caption pair is checked by `missingPairs`: both languages or neither.
  - Saving sends the full `photos` list (B4).
- **Tests:**
  - `adding photos to an existing album sends them on save`
  - `removing a photo drops it from the payload`
  - `reorder changes sort_order`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Photos with add, remove and reorder inside an album"`

### Task D6: Leaders
- **Files:** `sections/LeadersAdmin.tsx`, `LeadersAdmin.test.tsx`
- **Pairs:** `role` (line), `bio` (rich), both required.
- **Other fields:** `name`, `image`, `email`, `phone`, `sort_order` (shown as up and down buttons in the list, labelled "Move up" / "Move down"), `is_former` (Switch, "Former leader – show on the History page").
- **Publishing:** `PublishBar` with `visibleField="is_active"`, so the choices read "Show on website" / "Hide".
- **Tests:**
  - `show on website needs both languages`
  - `former leaders listed under their own tab`
  - `move up swaps sort_order with the row above`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Leaders with former-leader flag and ordering"`

### Task D7: Branches
- **Files:** `sections/BranchesAdmin.tsx`, `BranchesAdmin.test.tsx`
- **Pairs:** `location`, `service_time`, both required.
- **Other fields:** `name`, `leader`, `address`, `phone`, `email`, `image`, `map_url` (labelled "Google Maps link to this church").
- **Publishing:** `visibleField="is_active"`.
- **Tests:**
  - `show on website needs both languages`
  - `remove with undo`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): rebuild Branches"`

### Task D8: Users
- **Files:**
  - `sections/UsersAdmin.tsx` and `UsersAdmin.test.tsx`
  - delete `components/admin/AdminShell.tsx` and `components/admin/AdminModal.tsx`
- **Behaviour:**
  - The list shows name, email, role label and "Last signed in".
  - The add form offers two choices only: Media staff (`editor`), and Head admin (`admin`, offered only to a `super_admin`).
  - Each row has "Reset password", which opens a `FormModal` with a new password field of at least 8 characters, and "Remove".
  - Users removal does not use undo: it needs a confirmation that names the person, and it is immediate.
- **Tests:**
  - `admin is not offered the Head admin choice`
  - `reset password posts new password`
  - `cannot remove yourself` (the button is hidden)
- **Verify:** `grep -r "AdminModal\|AdminShell" frontend/src` returns nothing.
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Users with plain role choices and password reset"`

### Task D9: Home (dashboard)
- **Files:** `pages/admin/Dashboard.tsx`, `Dashboard.test.tsx`
- **Shows:**
  - A greeting.
  - Four big shortcut tiles: "Write news", "Add event", "Change front page", "Go live".
  - Unread messages and prayer requests.
  - "Drafts waiting", the five most recent drafts across news, events and sermons, each with an "Open" button.
- **Tests:**
  - `shows drafts waiting`
  - `tiles link to the right pages`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): friendly dashboard with shortcuts and drafts"`

### Task D10: Departments (new)
- **Files:** `sections/DepartmentsAdmin.tsx`, `DepartmentsAdmin.test.tsx`
- **Pairs:** `name` (line), `description` (rich), both required.
- **Other fields:**
  - `leader` and `leader_image`
  - `image` (cover photo)
  - `contact_email`
  - activities: a repeatable row with an `activity` pair and "+ Add activity" / "Remove"; each row is filled through the same `fillOther` mechanism
  - `icon`, chosen from `Users`, `Heart`, `Music`, `BookOpen`, `Baby`, `HandHeart` (shown as icons with i18n names)
  - `color`, chosen from `#6d28d9`, `#0a1f44`, `#dc2626`, `#15803d`, `#b45309`, `#0e7490` (shown as swatches with i18n names)
- **Publishing:** `visibleField="is_active"`.
- **Tests:**
  - `activities need both languages before showing on website`
  - `icon and colour are chosen from the fixed set only`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Departments screen"`

### Task D11: Messages and Prayer Requests
- **Files:** `sections/InboxAdmin.tsx` (prop `kind: 'messages' | 'prayers'`), `InboxAdmin.test.tsx`
- **Behaviour:**
  - Tabs: All, Unread.
  - Each row shows the sender, the subject or the first 80 characters, and the date in words in the current language (`date-fns` locale; use the English locale for `en`, and an i18n-driven relative format for `sw`).
  - Opening a message marks it read.
  - Each message has "Mark as unread" and "Remove" (with undo).
  - Prayers also have "Mark as prayed for". A private request shows a "Private" badge.
- **Tests:**
  - `opening marks read and lowers the sidebar count`
  - `mark as unread`
  - `prayer marked as prayed`
  - `remove with undo`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Messages and Prayer Requests inbox"`

### Task D12: Settings, plus the Live TV & Radio shortcut
- **Files:** `sections/SettingsPage.tsx` (prop `section?: 'live'`; when it is set, the page scrolls to the Live card and highlights it), `SettingsPage.test.tsx`
- **Cards, in order:**
  1. Live TV & Radio: `live_tv_url` with a preview via `videoEmbedUrl`; the `is_live` big switch, "We are live now"; `radio_stream_url`; the `schedule` pair.
  2. Contacts: `address` pair, phones, emails, `whatsapp_number`.
  3. Office hours: the pair.
  4. Social pages: Facebook, YouTube, Instagram.
  5. Map: `map_embed_url`, with help text that explains in plain words how to copy the link from Google Maps.
- **Saving:** one "Save changes" button.
- **Tests:**
  - `live switch saves immediately and shows "Live badge is now on the website"`. The switch saves on toggle, without "Save changes".
  - `bad link shows plain message next to the field`
  - `/admin/live opens with Live card focused`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): Settings and Live TV & Radio"`

### Task D13: History
- **Files:** `sections/HistoryAdmin.tsx`, `HistoryAdmin.test.tsx`
- **Top card:** the history intro (the `history_intro` rich pair on site settings) with its own save.
- **Milestone list:** sorted by year. Each milestone has a `year`, the `title` and `description` (rich) pairs, an optional photo, and `PublishBar`.
- **Tests:**
  - `intro saves to site settings`
  - `milestones sorted by year`
  - `publish needs both languages`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(admin): History intro and milestones"`

### Task D14: Front Page editor (mockup 6)

**Files:**
- Create: `frontend/src/components/home/HeroView.tsx` (extracted from `pages/public/Home.tsx` lines 67–220)
- Create: `frontend/src/lib/hero.ts`
- Create: `frontend/src/components/admin/FocusPicker.tsx`
- Modify: `frontend/src/components/home/HeroBackground.tsx` (`HeroSlider` takes `images: HeroImage[]` and sets `object-position: ${focus_x}% ${focus_y}%`)
- Modify: `frontend/src/pages/admin/sections/HeroAdmin.tsx` (rewritten as the "Front Page" editor)
- Modify: `frontend/src/pages/public/Home.tsx` (renders `<HeroView .../>`)
- Test: `frontend/src/lib/hero.test.ts`
- Test: `frontend/src/components/admin/FocusPicker.test.tsx`
- Test: `frontend/src/pages/admin/sections/HeroAdmin.test.tsx`

**Interfaces:**
- Produces `HeroView({ settings: HeroSettings; lang: Lang; verse?: DailyVerse | null; preview?: boolean })`.
  - The root has the Tailwind 4 `@container` class. Every responsive class inside uses container variants (`@md:`, `@lg:`), not viewport variants. That way a 390 px-wide preview box lays out exactly like a phone.
  - `preview` turns off the scroll parallax and the `min-h-screen`, using `aspect-[16/9]` on a computer and `aspect-[9/16]` on a phone.
  - Text alignment and block placement follow `settings.text_position`: `left` gives `items-start text-left`, `center` gives `items-center text-center`, `right` gives `items-end text-right`.
- Produces `heroGradient(position: TextPosition, color: string, opacity: number): string`.
  - `left`: `linear-gradient(90deg, rgba(c, o) 0%, rgba(c, o*0.6) 45%, rgba(c, 0) 100%)`
  - `right`: the same at 270deg
  - `center`: `radial-gradient(ellipse at center, rgba(c, o) 0%, rgba(c, o*0.5) 100%)`
  - `c` is the hex colour converted to `r,g,b`.
- Produces `FocusPicker({ image: HeroImage; onChange(next: HeroImage): void })`. A click or tap at pixel `(x, y)` sets `focus_x = round(100*x/width)` and `focus_y = round(100*y/height)`. A purple ring shows the point. Arrow keys move it by 5, for keyboard users.
- Editor layout:
  - The left column holds three sections.
    1. Photos: upload several, with a FocusPicker per photo; remove; the "Change every N seconds" setting when there are two or more; the video option is kept.
    2. Welcome text: `BilingualEditor` with the pairs `church_name`, `tagline`, `subtitle`, `btn1_label`, `btn2_label`. The button links are a Select of site pages, not free text.
    3. Position and darkness: Left / Centre / Right buttons, and a "Darkness" slider from 0 to 95%.
  - The right column has two previews, Computer (`HeroView preview` in a box 420 px wide) and Phone (a box 140 px wide, scaled). They read the unsaved form state.
  - "Publish changes" PUTs the settings. It is disabled until the `checked` tick is ticked whenever any text pair has changed.
  - "Restore previous" resets the form to the last loaded settings.
  - The Bible verses tab stays, restyled. Each verse uses `BilingualEditor` with the pairs `verse`, `reference` and `reflection`.

- [ ] **Step 1: Write the failing tests.**

```ts
test('left gradient is strongest on the left', () =>
  expect(heroGradient('left', '#0a1f44', 0.8)).toBe('linear-gradient(90deg, rgba(10,31,68,0.8) 0%, rgba(10,31,68,0.48) 45%, rgba(10,31,68,0) 100%)'))
test('right gradient mirrors left', ...)   // starts with 'linear-gradient(270deg,'
test('FocusPicker click sets percentages', ...) // mock getBoundingClientRect 400x200, click (100,150) -> focus 25,75
test('preview uses the unsaved text position', ...) // click "Right" -> HeroView root has data-position="right"
test('Restore previous discards edits', ...)
test('Publish changes sends bg_images with focus points', ...)
test('HeroView positions text by text_position', ...) // render each position; assert data-position and alignment class
```

- [ ] **Step 2: Run the tests to see them fail.**
  - Run: `npx vitest run src/lib/hero.test.ts src/components/admin/FocusPicker.test.tsx src/pages/admin/sections/HeroAdmin.test.tsx`
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run all checks.**
  - Run: `npm test && npm run lint && npm run build`
- [ ] **Step 5: Commit.** `git commit -m "feat(admin): Front Page editor with focus point, text position and live previews"`

---

## Part E: Public site

Every E task finishes with these checks:
- `npm test` passes
- the converted files leave `i18n-pending.json`
- a headless screenshot is taken at 1440×900 and 390×844, and sent to the owner with SendUserFile:

```bash
cd frontend && npm run build && (npx vite preview --port 4173 &) && sleep 3
google-chrome --headless=new --disable-gpu --hide-scrollbars --window-size=1440,900 \
  --screenshot=/tmp/shot-desktop.png http://localhost:4173/<page>
google-chrome --headless=new --disable-gpu --hide-scrollbars --window-size=390,844 \
  --screenshot=/tmp/shot-phone.png http://localhost:4173/<page>
```

Use the session scratchpad instead of `/tmp`, and stop the preview server afterwards. Do not open a visible browser; the owner's machine is short on memory and disk.

### Task E1: White look and the shared layout reading settings
- **Files:**
  - `styles/globals.css`: switch the public tokens and the `.card-base`, `.btn-primary`, `.section-*` utilities to the white palette, as in mockup 5.
  - `components/common/Navbar.tsx`, `Footer.tsx`, `WhatsAppFAB.tsx`, `LanguageToggle.tsx`
  - `components/layout/MainLayout.tsx`
  - `App.tsx` (`NotFound` moves to `pages/public/NotFound.tsx`, using i18n)
- **Behaviour:**
  - The footer reads phones, emails, address, office hours and social links from `useSiteSettings()`. A link that is empty in settings is hidden, not shown as a placeholder.
  - The WhatsApp button uses `whatsapp_number` and is hidden when it is empty.
  - The navbar shows a red "Live" badge linking to `/media/tv` when `is_live` is true.
- **Tests:**
  - `footer hides social icons with no link`
  - `live badge shown only when is_live`
  - `NotFound in en has no Swahili words`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Send the screenshots.
- [ ] Commit: `git commit -m "feat(site): white theme, settings-driven footer, WhatsApp and live badge"`

### Task E2: Home page
- **Files:** `pages/public/Home.tsx`, `Home.test.tsx`
- **Behaviour:**
  - The page uses `HeroView`.
  - Every `<img>` below the hero gets `loading="lazy"` and `decoding="async"`.
  - The news, events and programs sections read through `l()` (as changed in E5) and render the white cards from mockup 5.
  - The hardcoded button fallbacks (`lang === 'sw' ? 'Huduma Zetu' : 'Our Ministries'`) are replaced by i18n keys.
- **Tests:**
  - `hero uses saved focus point`: the `img` style `objectPosition` is `"20% 70%"`.
  - `below-the-fold images are lazy`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Send the screenshots.
- [ ] Commit: `git commit -m "feat(site): home page with positioned hero and lazy images"`

### Task E3: History, Leadership, Departments and Branches pages
- **Files:** `pages/public/Historia.tsx`, `Utawala.tsx`, `Idara.tsx`, `Shirika.tsx`, plus tests
- **Behaviour:**
  - Historia reads the intro from site settings, milestones from `/history`, and former leaders from `/leaders` where `is_former` is true. `mockHistory` and `mockLeaders` are no longer imported.
  - Utawala shows only current leaders (`is_former` false).
  - Shirika embeds the Google map from each branch's `map_url` when it is a Google Maps link, and otherwise shows a "Show on map" button.
  - Rich text is rendered with `<div className="prose-church" dangerouslySetInnerHTML>`. The backend has already cleaned it (B2).
- **Tests:**
  - `Historia renders milestones from the API in order`
  - `former leaders only on Historia`
  - `Utawala excludes former leaders`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Send the screenshots.
- [ ] Commit: `git commit -m "feat(site): history and leadership from the API; departments and branches restyled"`

### Task E4: News, Programs, Media and Contact pages
- **Files:** `pages/public/Habari.tsx`, `Programu.tsx`, `Media.tsx`, `Mawasiliano.tsx`, plus tests
- **Behaviour:**
  - Media's Live TV tab embeds `videoEmbedUrl(live_tv_url)` and shows "We are live now" or the schedule. The Radio tab plays `radio_stream_url` with `<audio controls>`. "Radio Kanisa FM" and every other literal moves into i18n.
  - Mawasiliano shows the contacts, office hours and `map_embed_url` iframe from settings. Its form error and success messages come from i18n.
- **Tests:**
  - `Media shows schedule when not live`
  - `Media embeds live link when live`
  - `contact page shows phone from settings`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Send the screenshots.
- [ ] Commit: `git commit -m "feat(site): media and contact pages read from settings; strings translated"`

### Task E5: Final language sweep
- **Files:**
  - `frontend/src/utils/lang.ts`: `l()` returns only the requested language, with no fallback to the other one.
  - `frontend/src/data/mockData.ts`: delete it if nothing imports it.
  - `frontend/src/test/i18n-pending.json`: it must end as `[]`.
  - `frontend/src/test/no-hardcoded-strings.test.ts`: add `test('pending list is empty', () => expect(pending).toEqual([]))`.
- **Tests:**
  - `l() never mixes languages`: `l({title_sw: 'A', title_en: ''}, 'title', 'en') === ''`
  - `pending list is empty`
- [ ] Write the failing tests and confirm they fail.
- [ ] Implement and confirm everything passes.
- [ ] Commit: `git commit -m "feat(site): no language fallback; every string translated"`

### Task E6: Walk-through with media staff

This is a manual acceptance check of spec section 13. It needs no code.

- [ ] Run the full checks.
  - Run: `cd backend && venv_linux/bin/pytest -q && cd ../frontend && npm test && npm run lint && npm run build`
  - Expected: all green.
- [ ] Load sample content: one item per section, written in Swahili and auto-filled in English. This lets the owner see a full site.
- [ ] The owner asks a media staff member to do these tasks with no help, and notes any point where they hesitated:
  1. publish a news article with a photo in both languages
  2. change the front-page photo and welcome text, and check the computer and phone previews
  3. remove an item and bring it back with Undo
  4. switch the panel and the website to English, then to Swahili, and look for any word in the other language
- [ ] Each hesitation becomes a follow-up task. Fix wording first.
