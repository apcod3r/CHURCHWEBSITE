# Friendly Admin Panel and White Theme: Design

Date: 2026-11-28
Project: Moravian Church Tanzania, Southern Western Province website (`/home/apcoder/churchwebsite`)
Mockups: `docs/superpowers/specs/mockups/` (images 2, 3, 5 and 6 show the approved direction; 1 and 4 show the rejected dark theme)

## 1. Intent

The church's **media staff** must be able to run the whole website without technical help: add, change and remove
news, events, sermons, photos, the front-page welcome, and the rest. They are not technical people. Today's admin panel
works, but it looks like a developer tool. It uses technical words, shows every field twice (Swahili and English side by
side), has no proper text editor, uses the browser's plain delete pop-up, and has no undo. It is written only in
Swahili, and several needed screens are missing.

The site is bilingual (Swahili is the primary language, English is the second). **The owner's firm rule: the language
switch changes everything to one language at a time. No screen may mix Swahili and English words.** This applies to the
public website and the admin panel, for both the interface text and the content.

## 2. Users and roles

| Account (shown to users as) | Backend role | Can do |
|---|---|---|
| Head admin (*Msimamizi Mkuu*) | `super_admin` / `admin` | Everything, plus creating and removing accounts and resetting staff passwords |
| Media staff (*Mhariri wa Media*) | `editor` | All website content and settings. No access to the account list. |

- There are **no department-leader accounts and no committee feature**. The owner decided this explicitly. Departments
  are managed by media staff.
- The existing `viewer` role is not offered in the UI.
- Every user can change their own password from their profile menu.
- An `admin` can no longer create or promote a `super_admin` (this fixes the bug found in review). The backend accepts
  only valid role names.

## 3. Goals

1. **Plain-language, guided admin.** Every page opens with one sentence explaining what it is for. There is one big,
   clearly labelled "+ Add" button. Status is shown in words ("Visible on the website" / "Not published yet"). Edit and
   Remove are labelled buttons, not bare icons. Error messages are plain sentences with no technical terms (the current
   "backend port 8000" message goes).
2. **One-language writing.** Staff choose the language they write in. The panel automatically fills in the other
   language and shows it beside the form for checking (mockup 3). A draft may be saved in one language only. **Publishing
   requires both languages filled in and a ticked "I have checked the [other] version" box.** As a result, a visitor
   never sees content that has not been translated.
3. **The whole admin interface is translated** (Swahili and English) through the existing i18next setup. A language
   switch sits in the admin top bar. Today, 0 of the 9 admin sections use i18n.
4. **Every leftover hardcoded string in the public site moves into i18n.** Examples: the Media page, the 404 page,
   "Radio Kanisa FM". A switch to English leaves no Swahili words, and a switch to Swahili leaves no English words.
5. **Safe removal.** "Remove" asks in plain words, then removes. A bar at the bottom offers **Undo** for about 10 seconds
   (mockups 1 and 2).
6. **Proper text editor** for long text (news body, descriptions). The editor offers only bold, italic, heading, list,
   link and photo, and uses the already-installed Tiptap.
7. **Drafts work.** Staff can see and edit unpublished items. Today, unpublished news disappears from the admin because
   the admin uses the public, published-only endpoints. This is a bug to fix.
8. **White theme for both the admin and the public website** (mockups 2, 3, 5, 6). The colours come from the site map:
   dark blue is the main colour (sidebar, header, headings, text), purple is for main buttons and highlights, red is for
   Live TV and alerts, and the background is white. The public website is restyled from its current dark look to the
   white look in mockup 5.
9. **Usable on a phone** as well as a computer. On narrow screens the sidebar collapses into a menu button, and forms
   stack into one column.

## 4. Screens

Sidebar groups and items, in this order (mockup 2):

- **Content:** Home (dashboard), News, Events, Sermons, Photos, Live TV & Radio
- **Church:** Departments, Branches, Leaders, History, Front Page
- **Messages:** Messages, Prayer Requests (each with a count of unread items)
- **System:** Settings, Users (Users is visible to head admins only)

Every list screen follows mockup 2:

- a title and a one-sentence help line
- a big "+ Add" button
- filter tabs by status: All / Visible on the website / Not published yet
- a search box
- one row per item with a picture, title and meta line, a status pill, and Edit and Remove buttons

Every add/edit form follows mockup 3:

- numbered sections
- a "Who can see this?" choice: "Only staff (draft)" or "Everyone on the website"
- a "Save draft" button and a "Publish now" button

### 4.1 Existing sections, reworked into the new pattern
News, Events, Sermons (currently "Media"), Photos/Gallery, Branches, Leaders, Users, Front Page.

- **Photos (gallery):** staff can add and remove photos in an existing album. The current `PATCH /gallery/{id}` ignores
  photos; fix it. Albums get a published flag.
- **Leaders:** add a "Former leader" toggle, so the History page's "past senior leaders" section is fed from the Leaders
  screen.

### 4.2 New screens
- **Departments (Idara):** name, description, leader name and photo, cover image, a list of activities, and an icon and
  colour picked from a small fixed set. The API already exists; there is no screen today.
- **Messages and Prayer Requests:** an inbox. Staff can open a message, mark it read or unread, and delete it. An unread
  count shows in the sidebar. Prayer requests marked private are shown only here, never on the public site. The backend
  needs endpoints for mark-read and delete.
- **Settings (Mipangilio)**, which replaces today's placeholder:
  - office address, phone numbers, emails, WhatsApp number
  - office hours (bilingual)
  - Facebook, YouTube and Instagram links
  - Google Maps location for the contact page
  - Live TV: the YouTube or Facebook live link, plus a "We are live now" switch that controls the Live badge
  - radio stream URL
  - broadcast and radio schedule (bilingual free text)

  The footer, the contact page, the WhatsApp button and the Media page read these values instead of the hardcoded
  placeholders they use today. Live TV & Radio in the sidebar opens the Live part of Settings directly, because it
  changes most often.
- **History (Historia):** an intro text, plus timeline milestones (year, title, description, optional photo, order).
  This replaces `mockHistory`.

### 4.3 Front Page (hero) editor (mockup 6)
The current editor has Content / Background / Verses tabs. Text is always centred, and there is no preview. The new
editor provides:

1. **Background photos.** Drag in one or more photos (several rotate as a slider; the existing slider and video options
   stay). On each photo, **the user taps the important point**. The public hero uses that point as the image focus, so
   it is never cropped out on phones.
2. **Welcome text** (church name, tagline, subtitle, button labels) uses the one-language writing flow from goal 2.
3. **Text position: Left / Centre / Right.** The darkening gradient follows the text side automatically, so the words
   stay readable.
4. **Darkness slider** for the photo overlay.
5. **Live preview** at computer width and phone width, updated as the user changes things. The preview must use the
   same component as the public hero, so what staff see is exactly what goes live.
6. **"Publish changes"** saves the settings. **"Restore previous"** discards unsaved edits.

The Bible-verse tab is kept and reworked into the new style.

## 5. Non-goals
- Department-leader accounts, committees, or an approval workflow
- Dark theme or a theme switcher
- Live chat (the WhatsApp button covers this)
- A mobile app, or more than one province
- Changing the tech stack

## 6. Anti-goals (failures even if everything "works")
- Any screen, button, message or piece of content that mixes Swahili and English
- Technical words in the admin, such as "slug", "URL", "API", "overlay", "sort_order", "backend" or raw category codes.
  Field labels describe the thing in everyday words. For example, "Link to the YouTube live video" instead of
  "Video URL".
- Content lost because of one wrong click
- An English visitor seeing an untranslated Swahili article, or the reverse

## 7. Constraints
- **Stack stays the same:** FastAPI + SQLAlchemy + Alembic + PostgreSQL on the backend; React 19 + Vite + Tailwind 4 +
  TanStack Query + i18next on the frontend. Schema changes go through Alembic migrations.
- **The development machine is low on disk (about 10 GB free).** Avoid heavy new tooling. A self-hosted translation
  server is ruled out.
- **Translation service:** today, `POST /translate` proxies to MyMemory (free).
  - Anonymous use is limited to about 5,000 characters a day; adding an email in the request raises this to about
    50,000.
  - The backend sends a church contact email from a new setting, `TRANSLATE_CONTACT_EMAIL`.
  - Translation stays behind one backend function so the provider can be swapped later (for example, to Google Cloud
    Translation) without touching the frontend.
  - Translation must work on formatted text (Tiptap HTML) without breaking the formatting.
  - If translation fails or the quota runs out, the form says so in plain words and lets staff type the other language
    themselves.
- **Visitors have low data allowances,** so photos are resized and compressed on upload (Pillow; about 1920 px longest
  side, JPEG or WebP at about 80% quality), and the public site uses lazy loading.
- **Rich text is stored as HTML** in the existing `content_*` and `description_*` columns, and must be sanitised when
  shown on the public site.
- **Prerequisites (blocking):**
  - Rebuild `backend/venv_linux` with Python 3.12 (it broke when the OS moved to Python 3.14).
  - Install npm.
  - Apply the pending migration `a1b2c3d4e5f6`.
  - Add `backend/venv_linux/` to `.gitignore`.
  - Commit the large amount of uncommitted work before starting.

## 8. Approaches considered
- **A. Rework the existing React admin in place (chosen by the owner).** Redesign the shared admin building blocks
  (`AdminShell`, `AdminModal` and its form primitives) once, so every section benefits, then add the missing screens.
  This keeps all working code, gives full control over plain wording, and allows complete translation.
- **B. A ready-made admin toolkit (react-admin / Refine) on the existing API.** Rejected: the result looks like a
  generic database tool, and bending it into a guided, plain-language flow costs as much as A.
- **C. Replace the backend with a headless CMS (Directus / Strapi).** Rejected: it throws away the working backend and
  data, its admin screens can't be fully Swahili (which breaks the one-language rule), and it adds a server to host.

## 9. Decided by the owner
- Approach A
- White theme for both the admin and the website, in the site-map colours
- Write in one language, auto-fill the other, check it, then publish
- Two account types only (head admin, media staff); no committees or department-leader accounts
- A Departments admin screen
- Hero: background photo(s) and welcome text, with the text correctly positioned and readable

## 10. Calls made by Claude (open to correction)
- Role labels "Head admin" and "Media staff", and mapping them to the existing `admin`/`super_admin`/`editor` roles
- **Undo** is a delayed delete: the request is sent after about 10 seconds unless Undo is pressed. If the tab closes
  first, nothing is deleted (the safe direction). There is no recycle bin.
- Publishing requires both languages plus the "checked" tick; drafts may have one language
- **Hero:** a focus point per photo (stored with each image), text position left/centre/right, and the gradient side
  follows the text
- The Settings screen holds contact details, social links, live and radio links, and schedules. Live TV & Radio is a
  shortcut into it.
- "Former leader" is a flag on Leaders rather than a separate table
- Photo compression on upload; the MyMemory email setting; a swappable translation provider
- Categories are chosen from fixed lists, with labels in both languages
- **Two-language rule for types without drafts.** Leaders, branches and departments have a "Show on website" switch
  instead of drafts. Turning it on requires both languages, the same as publishing.
- **Sermons:** videos are added by pasting a YouTube or Facebook link, and the form shows the video so staff can confirm
  it is the right one. Audio can be uploaded as MP3. Large video files are not uploaded to the server, because of disk
  and data limits.
- **Hero image format:** `bg_images` changes from a list of URLs to a list of `{url, focus_x, focus_y}`. A migration
  converts the existing entries, with the focus set to the centre.
- `TRANSLATE_CONTACT_EMAIL` is set to the church office email at deployment. Until then, translation runs on the
  smaller anonymous limit.

## 11. Left to the builder
- Exact component structure, file layout, and whether forms are modal windows or full pages. The mockups show full
  pages for long forms (news) and modals for short ones.
- How the phone-width preview is rendered (scaled container, container queries, or an iframe), provided it uses the
  real hero component
- Backend shape for admin-only listing of unpublished items (a query flag, or separate `/admin/...` routes)
- Sanitiser choice, Tiptap configuration, and the translation chunking strategy
- Test coverage. At minimum: API tests for role checks, drafts visibility, settings, inbox and hero; plus a check that
  no admin or public component contains a hardcoded user-visible string.

## 12. Suggested build order
1. Prerequisites (section 7)
2. Backend fixes: drafts visible to staff, role validation, gallery photo update, inbox endpoints, settings model, history
   model, hero fields, image compression, translation email
3. New shared admin building blocks: white theme, i18n, plain-language status, undo, the one-language writing flow,
   Tiptap
4. Rework the existing sections into the new pattern
5. New screens: Departments, Messages/Prayers, Settings, History; then the Front Page editor
6. Public site: white restyle, remove hardcoded strings, read from Settings, hero focus point and text position
7. Walk-through with a media staff member: can they publish a news post with a photo in both languages, change the
   front-page photo, and undo a removal, with no help?

## 13. Success looks like
A media staff member who has never seen the panel can, without help:
- publish a news article with a photo in both languages in a few minutes
- change the front-page photo and welcome text and see it correctly placed on computer and phone
- remove an item and bring it back with Undo
- switch the panel and the website to English (or Swahili) and find no word in the other language
