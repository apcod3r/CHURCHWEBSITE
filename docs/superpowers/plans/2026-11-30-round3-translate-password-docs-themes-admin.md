# Round 3: Long Translations, Passwords, Documents, Dark/White Looks, Friendly Admin — Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Owner's request of 2026-11-30, in their words: "both dark and white … changed from the settings on admin panel", "change my password", "document upload, so the constitution and policies can come back", "clear up the small leftovers", "the friendlier admin panel … plan you approved on 28 November", "if thing is not necessary to be changed do not change", and "as many characters as possible on the full content … 500 characters is too small".

**Spec:** this file plus `docs/superpowers/plans/2026-11-28-friendly-admin-panel.md` (approved 2026-11-28; tasks referenced by their IDs, with the amendments below) and its spec `docs/superpowers/specs/2026-11-28-friendly-admin-panel-design.md`.

## Amendments to the 2026-11-28 plan

- **Public look:** the plan's Task E1 replaced the dark look with white. Instead, `site_settings.theme` (`dark` | `light`, default `dark`) chooses the look; Mipangilio has the switch. Dark stays exactly as it is; the white tokens from mockup 5 apply under `[data-site-theme=light]`.
- **"Do not change what need not change":** sections that already work in the current admin keep their behaviour; the redesign changes their screens, not their data or rules. Tasks already done (see the plan's "Done ahead of this plan") are not redone.
- **Long text:** translation splits text into ≤ 450-character pieces (B10). No article length limit exists in the database (`Text`); the admin must not add one.

## Global Constraints

As in the 2026-11-28 plan's Global Constraints (no mixed languages, no technical words, role labels, colours, undo 10 s, photos, publishing rule, translation module, Alembic only, allowed dependencies `Pillow`, `nh3` and test packages only, 390 px layouts), plus: migrations run with the backend stopped, never chained with a downgrade.

## Tasks, in order

| # | Task | Source |
|---|---|---|
| R1 | Translation service: chunks of ≤ 450 chars, HTML-aware, editors allowed, clear quota/unavailable errors | B10 as written |
| R2 | Change my own password (current + new, min 8) and a super admin/admin resetting another user's password under the role rules | B3 password part |
| R3 | Review leftovers: empty headings hidden; inbox loading/error states; DELETE 404s; settings `max_length` → 422 naming the field; Swahili radio labels; site-settings first-read race; clearing images/emails (send `""` → null) | sweep review minors |
| R4 | Governance documents: `documents` table (title pair, file URL, size, sort_order, published), PDF upload (≤ 10 MB, `application/pdf` only), admin section "Nyaraka", Utawala lists published ones with a real download link | new, owner request |
| R5 | Dark/white look: `site_settings.theme`, switch in Mipangilio, public layout sets `data-site-theme`, white tokens per mockup 5 | E1 amended |
| R6 | Friendly admin: B2, B4, B8, B9, C1–C6, D1–D14, E2–E6 as written in the 2026-11-28 plan, minus what is already done | 2026-11-28 plan |

Each task: failing tests first, implement, full suites green, commit, screenshot what changed, ledger line.
