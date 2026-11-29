# News article page, admin-managed History, former leaders — design

Date: 2026-11-30. Size: small change. Approved approach: A.

## Intent

The owner published a news item and found that "Soma zaidi" leads nowhere. The History
page's timeline and "former leaders" are typed into the code (`data/mockData.ts`), and the
owner wants everything on those pages to come from the admin panel, with the pages looking
exactly as they do now.

## Goals

1. Clicking a news card or "Soma zaidi" opens the full article at `/habari/:id`.
2. History timeline entries are added, edited, hidden and removed in the admin.
3. Former leaders are ordinary leaders with a "former leader" switch, managed in the
   admin's Viongozi section. They show on the History page, not on the Leadership page.
4. The public History and Leadership pages keep their current look.

## Non-goals

- The admin redesign, white theme, two-language publish rule and rich-text editor from
  `docs/superpowers/plans/2026-11-28-friendly-admin-panel.md`. This work is built so those
  tasks can still be done later without redoing it.
- The History page intro text (a site setting, plan Task B6) and the Leadership page's
  "governance documents" cards.

## Approaches

- **A. Build now in the current admin style (picked).** A History section in the
  existing admin (`AdminShell` + `AdminModal`), a "former leader" switch on leaders, and an
  article page. Data is stored the way plan Task B7 describes, so the redesign later swaps
  only the screens.
- B. Wait for the admin redesign. Rejected: history depends on about 15 earlier plan
  tasks, and the owner needs it now.
- C. Store history as one text block in site settings. Rejected: the timeline needs
  separate entries (year, colour, alternating cards) to keep its look.

## Design

### News article page

- New `pages/public/HabariDetail.tsx`, routed at `/habari/:id` (replacing the route that
  re-rendered the list). It uses `useNewsItem(id)`.
- Same dark style as the other public pages: hero band with category tag, title, date and
  author; the image if there is one; the article text in a readable column. The text is
  plain text, so it is shown with line breaks kept (`whitespace-pre-line`), never as HTML.
- A "back to all news" link, plus loading, "not found" and error states. All new words go
  through i18n in both languages.
- Unpublished or missing items show "not found" (the API already returns 404 for them).

### History entries (backend)

- Table `history_milestones`, model `HistoryMilestone`, as plan Task B7 specifies: `year`
  (required), `title_sw`, `title_en`, `description_sw`, `description_en`, `image`,
  `sort_order` (default 0), `published` (default false). **Added beyond B7:** `kind`, one
  of `founding | growth | leadership | achievement` (default `growth`), which keeps
  today's dot and year colours.
- `/api/v1/history`: list, get, create, PATCH, delete, behaving like `/events`. The public
  list shows published entries only, ordered by `sort_order` then `year`. Editors and
  admins write; an `include_drafts` flag lets staff see hidden entries.
- One Alembic migration chained from `a1b2c3d4e5f6`. It also adds `leaders.is_former`.
- Tests in `backend/tests/test_history.py` cover order, hidden entries not being public,
  writes needing a staff login, and the `is_former` filter.

### The existing 6 timeline entries

- A one-off script, `backend/scripts/seed_history.py`, copies the 6 entries from
  `mockData.ts` into the table as **published**, so visitors see no change. It is not
  part of the migration, so test databases stay empty. The placeholder pictures are not
  copied. Running it twice does not duplicate entries.
- The 3 sample "former leaders" are invented names and are not copied.

### Leaders

- `leaders.is_former` (Boolean, default false). The admin form gets a switch: "Kiongozi
  wa zamani – onyesha kwenye ukurasa wa Historia". The admin list marks former leaders.
- Leadership page (Utawala): only current leaders. History page: only former leaders, and
  that section is hidden while there are none.
- **Bug fix found while designing:** `GET /leaders` returns every leader, including ones
  switched off in the admin, so switching a leader off does not hide them. The public
  list will return only `is_active` leaders. Staff get all of them with `include_drafts`,
  the same flag as history, so the admin list still shows hidden ones.

### History admin

- New "Historia" item in the admin sidebar, route `/admin/history`, built like the other
  sections. The list is sorted by year and shows whether each entry is visible. The form
  has: year, kind (plain names: Mwanzo / Ukuaji / Uongozi / Mafanikio), title and text in
  both languages, optional photo, order number, and a "show on website" switch.

### Public History page

- Same markup and animations as today. Timeline entries come from `/history`, former
  leaders from `/leaders`. The kind tag shows a translated name instead of the raw code
  (`founding`). Loading shows placeholder cards; an empty timeline shows one plain
  sentence.

## Constraints

- Swahili and English must never be mixed on one screen; new strings go through i18n,
  and the existing parity test must pass.
- Python 3.12 venv, no new packages.
- The plan file is updated: B7 is marked done early (with the extra `kind` column), and
  later plan migrations chain after this one.

## Left to the builder

Exact spacing and copy of the article page within the existing style; test names.
