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
- **Zero horizontal overflow at 375px:**
  - Never give containers fixed pixel widths wider than `100%` without
    `max-width: 100%`.
  - Use `min-width: 0` on flex/grid children that hold long text, URLs, or
    `.dk-mono` IDs so they can shrink and wrap (`overflow-wrap: anywhere`).
  - Wrap wide data tables or `<pre>` code blocks in `overflow-x: auto`
    containers so the page itself never scrolls horizontally.
- **No floating action buttons (FABs):** keep create actions in
  `.dk-collection-header` or `.dk-toolbar`, where they wrap naturally with the
  collection title.

## 2. Touch targets (`--dk-size-touch`: 44px)

At `<= 820px` or on coarse pointers (`(pointer: coarse)`):

- Every interactive control offers a target of at least `44px`
  (`--dk-size-touch`). The rule is about the **target, not the shape**.
- A control that is a box (`.dk-button`, `.dk-input`, `.dk-select`,
  `.dk-textarea`, `.dk-tabs` segments, icon buttons, nav rows) is `44px` tall;
  the kit does that.
- A control that is not a box keeps its size and gets a hit area: `.dk-hit`
  on a link in a row, a small icon button or a bare checkbox, or
  `.dk-hit-links` on a region for every classless link in it. **Never** give a
  link `min-height: 44px` or block padding, and never apply a 44px floor to
  the title button of a list row: that turns links into tall bordered boxes
  and makes rows uneven. The row carries the 44px through its padding.
- Typed text is `--dk-text-lg` (16px) in fields on touch, so focusing one
  does not zoom the page on iOS. The kit does that for `.dk-input`,
  `.dk-select`, `.dk-textarea` and the shell search.
- Checkboxes and radios keep their compact visual box, wrapped inside
  `label.dk-check` so the full label provides a `44px` tap target.
- A hit area never covers another target's shape. Rows of targets are 44px
  apart; two targets stacked in one row shift their areas apart with
  `--dk-hit-x` / `--dk-hit-y`.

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

- Use `--dk-text-body` (`14px`) for body and form controls; never shrink text
  below `--dk-text-sm` (`12px`).
- Keep page gutters at `--dk-space-4` (16px) on phone and `--dk-space-6` (24px)
  on desktop.
- Stack form actions cleanly or place primary action last/full-width when
  appropriate inside mobile dialog footers.
