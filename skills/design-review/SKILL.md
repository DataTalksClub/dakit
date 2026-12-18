---
name: design-review
description: Mandatory independent designer-review gate after every UI task. Requires desktop (1440x900) and mobile (375x844) screenshots in light and dark themes, checks spacing, alignment, mobile-first layout, and token conformance, and defaults to CHANGES REQUESTED until every check passes before merge.
---

# Design Review

Every UI change requires an independent designer-review step before merge
(implementer -> reviewer). Do not self-approve from code inspection alone:
render the UI, inspect real screenshots, and verify conformance.

**Default verdict:** `CHANGES REQUESTED` until every item below is proven with
screenshots and build/lint checks. Any failure must be fixed before merging.

## 1. Required evidence

Capture screenshots of every changed view and state at **both** viewports in
**both** themes (`light` and `dark`):

- **Desktop:** `1440x900` (light + dark)
- **Mobile:** `375x844` (light + dark)
- **Interactive states:** open dialogs, dropdown/account menus, validation
  errors, loading overlays, and empty states where applicable.

If automated checks are available in the repo, run them too:

```bash
node build.mjs
node scripts/check-borders.mjs css <app-paths>
node scripts/check-colors.mjs css <app-paths>
node scripts/check-scale.mjs css <app-paths>
node scripts/check-slop.mjs css js <app-paths>
```

## 2. Conformance checklist

### Token & color discipline
- [ ] **Semantic tokens only:** no raw hex/rgb values and no primitive tokens
  (`--dk-gray-*`, `--dk-blue-*`, etc.) in application CSS.
- [ ] **One accent per screen:** accent blue marks primary/interactive/selected
  elements only; competing elements do not shout in accent.
- [ ] **Status is status-only:** `success`, `warning`, `danger`, `info` appear
  only as paired `text` + `bg` tokens (`--dk-*-text` on `--dk-*-bg`) to report
  real state.
- [ ] **Dark theme parity:** no invisible text, washed-out surfaces, harsh
  borders, or light-only assumptions in `[data-theme="dark"]`.

### Borders & focus
- [ ] **No accent borders:** borders are always neutral, `1px`, even on all
  sides (`--dk-border-default`, `--dk-border-control-hover`, `--dk-border-strong`).
  No colored alert outlines, left/top stripes, rails, or inset shadow accents.
- [ ] **Focus visibility:** keyboard focus (`:focus-visible`) renders a clear
  `--dk-focus-ring` outline and is never clipped or removed.

### Spacing, alignment & hierarchy
- [ ] **4px grid only:** all gaps, margins, and paddings use `--dk-space-*`,
  `--dk-gap-*`, or `--dk-pad-*`. No ad-hoc pixel values.
- [ ] **Proximity:** inner padding/gaps inside a group are strictly smaller than
  outer gaps between groups.
- [ ] **Alignment:** labels and row titles share a clean vertical axis; icons
  and controls are vertically centered (`align-items: center`); table numbers
  and mono quantities are right-aligned.
- [ ] **Clear hierarchy:** one `h1`, one primary action per view, no vanity KPI
  stat strips above actionable lists.

### Record detail (`docs/record-detail.md`)
- [ ] **Order:** back link, name, one state badge, the next step with its
  control, facts, sections, closed disclosures. The first screen holds at
  most one filled button.
- [ ] **Once:** the next step, each fact, each count and each control appear
  in one place on the populated record.
- [ ] **Destructive actions** are in the More menu, in danger text, last, and
  confirm.
- [ ] **No raw URL, route path, id or field name** as a label.
- [ ] **Container and width:** no parent heading or tab bar above the record,
  one tab bar at most, no boxed inner scroller, nothing wider than the measure
  plus the facts column at 1920px and beyond.

### Mobile-first (`375x844`)
- [ ] **Zero horizontal overflow:** `document.documentElement.scrollWidth <= window.innerWidth`
  at `375px`. Long IDs, URLs, and tables wrap or scroll within their own container.
- [ ] **44px touch targets:** every control offers a 44px (`--dk-size-touch`)
  target. Boxes (button, input, select, tab, nav item) are 44px tall; links
  in rows, small icons and bare checkboxes keep their shape and carry a hit
  area (`.dk-hit`, `.dk-hit-links`, `label.dk-check`). Reject a link grown
  into a 44px box, a row twice as tall as its neighbours, and a one-line
  title floating in an empty band. Fields are typed at 16px.
- [ ] **Readable text:** no text smaller than `12px` (`--dk-text-sm`); body copy
  is `14px` (`--dk-text-body`).

### Empty, loading & error states
- [ ] **Empty states:** explain why the view is empty and provide one safe next
  action (`.dk-empty`).
- [ ] **Error states:** inline/contextual `--dk-danger-*` feedback with plain
  copy and a recovery action ("Try again"), never a raw stack trace.
- [ ] **Loading states:** dialogs load data before opening (`openWhenReady`);
  no half-loaded flashes.

### Concise copy & no information overload
- [ ] **Clear month, period & unit labels:** every time-scoped or unit-bearing
  metric, heading, and table column states its period and unit directly.
- [ ] **Concise metric cards:** label + value + at most one `.dk-stat__meta`
  comparison; no description paragraphs inside `.dk-stat`.
- [ ] **No slop leaks:** challenge every heading, summary, chip, column, and
  message in the rendered default, filtered, empty, and incomplete states.
  Check for runtime source names, duplicate labels, calculation narration, and
  diagnostic dumps. Useful evidence has a named secondary destination.
  See [Concise copy and slop leaks](../../docs/guidelines.md#concise-copy-and-slop-leaks).
- [ ] **Useful details & actionable warnings:** `<details class="dk-details">`
  used only where genuinely useful (omitted when self-explanatory);
  `.dk-callout--warning` / `--danger` used only for actionable states with a fix.

## 3. Verdict format

Report the review explicitly:

- **Verdict:** `APPROVED` or `CHANGES REQUESTED`
- **Viewports & themes inspected:** list exact screenshots (`1440x900` light/dark,
  `375x844` light/dark)
- **Findings:** concrete file/element + what failed + required fix (if `CHANGES REQUESTED`)
