---
name: mobile-first
description: Mobile-first layout, touch-target, and responsive rules for building UIs with dakit. Start at 375px, enforce 44px touch targets, eliminate horizontal overflow, and layer desktop enhancements above 820px.
---

# Mobile-First Rules

Every dakit interface is designed and built **mobile-first** (375px baseline),
then enhanced for larger viewports (`> 820px`).

## 1. Layout & breakpoints

- **Single column by default:** stack cards, form fields, and split views
  vertically in the base styles. Add multi-column grids or side-by-side layouts
  only inside `@media (min-width: 821px)` (or let dakit's built-in `<= 820px`
  rules collapse them cleanly).
- **Zero horizontal overflow at 375px, and again at 360px:**
  - Never give containers fixed pixel widths wider than `100%` without
    `max-width: 100%`.
  - Use `min-width: 0` on flex/grid children that hold long text, URLs, or
    `.dk-mono` IDs so they can shrink and wrap (`overflow-wrap: anywhere`).
  - Turn a dense multi-column table into labelled rows (each cell shows its
    column name) at `<= 820px`, or wrap it, like a `<pre>` code block, in an
    `overflow-x: auto` container so the page itself never scrolls
    horizontally.
- **No floating action buttons (FABs):** keep create actions in
  `.dk-collection-header` or `.dk-toolbar`, where they wrap naturally with the
  collection title.

## 2. Touch targets (`--dk-size-touch`: 44px)

At `<= 820px` or on coarse pointers (`(pointer: coarse)`):

- Every interactive control (`.dk-button`, `.dk-input`, `.dk-select`,
  `.dk-textarea`, `.dk-tabs` segments, icon buttons, nav links) must be at
  least `44px` (`--dk-size-touch`) tall.
- Checkboxes and radios keep their compact visual box, wrapped inside
  `label.dk-check` so the full label provides a `44px` tap target.
- Keep at least `--dk-space-2` (8px) or `--dk-gap-control` (12px) between
  adjacent tap targets to prevent mis-taps.

## 3. Navigation, dialogs & splits on phone

- **App shell (`.dk-shell`):** collapses to a `48px` (`--dk-size-topbar`) top
  bar with menu trigger, title, notifications, and account avatar; navigation
  moves into a modal drawer (`dist/shell.js`).
- **Dialogs (`.dk-dialog`):** automatically become full-screen sheets at
  `<= 820px` with `.dk-dialog__foot` pinned to the bottom. Always set
  `--dk-dialog-width` rather than `width` so the mobile sheet rule wins.
- **List–detail split (`.dk-split`):** shows one pane at a time on phone,
  driven by URL state (`dist/split.js`), returning focus to the selected row on
  Back.
- **Segmented controls (`.dk-tabs`):** scroll horizontally inside the track on
  narrow screens rather than wrapping into awkward multi-line pills.

## 4. Typography & spacing on phone

- Use `--dk-text-body` (`14px`) or `--dk-text-md` (`13px`) for body and form
  controls; never shrink text below `--dk-text-xs` (`11px`).
- The page gutter is `--dk-pad-page` (16px) up to 820px and
  `--dk-pad-page-wide` (24px) above it, written as `padding-inline`. Inside
  the app shell a page adds no gutter: `.dk-main` already has one.
- Stack form actions cleanly or place primary action last/full-width when
  appropriate inside mobile dialog footers.
