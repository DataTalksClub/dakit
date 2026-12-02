---
name: dakit-usage
description: Usage guidance for agents building UIs with dakit. Covers token layering, spacing scale, component selection, action placement, and the mandatory mobile-first and design-review workflow.
---

# Using dakit

dakit is a dependency-free, token-driven design system (`dist/dakit.css`,
`dist/tokens.css`, `dist/*.js`). Follow these rules whenever building or
modifying UI in a project that uses dakit.

## 1. Setup & imports

Include the full bundle or tokens-only stylesheet:

```html
<link rel="stylesheet" href="path/to/dakit/dist/dakit.css">
```

Add the theme boot script in `<head>` before first paint:

```html
<script>
  const stored = localStorage.getItem("dakit-theme");
  document.documentElement.dataset.theme =
    stored === "dark" || stored === "light"
      ? stored
      : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
</script>
```

Optional brand themes (such as `dist/theme-dtc.css` with `data-brand="dtc"`)
layer after `dist/dakit.css`.

## 2. Non-negotiable token rules

1. **Semantic tokens only:** use `--dk-bg-*`, `--dk-text-*`, `--dk-border-*`,
   `--dk-accent-*`, `--dk-success-*`, `--dk-warning-*`, `--dk-danger-*`,
   `--dk-info-*`. Never reference `--dk-gray-*` or `--dk-blue-*` primitives, and
   never hardcode hex/rgb colors in app CSS.
2. **4px spacing grid only:** use `--dk-space-1`..`--dk-space-8` (4px..40px) or
   semantic spacing roles (`--dk-gap-control` 12px, `--dk-gap-block` 16px,
   `--dk-gap-section` 24px, `--dk-pad-cell` 8px 12px, `--dk-pad-panel` 16px).
3. **Neutral borders only:** `1px solid var(--dk-border-default)` (or
   `--dk-border-strong` / `--dk-border-control-hover`). Accent borders, colored
   left/top stripes, and inset shadow accents are forbidden.
4. **Mono for data:** use `.dk-mono` / `--dk-font-mono` for IDs, timestamps,
   durations, quantities, and code — never for prose or headings.

## 3. Component & layout selection

- **Stacks & clusters:** `.dk-stack` (vertical, `gap-block`), `.dk-stack--tight`,
  `.dk-stack--section`, `.dk-cluster` (wrapping row, `gap-control`).
- **Action placement:** `.dk-page-header` is for title + subtitle only. Put
  create/filter/refresh actions on the collection they act on using
  `.dk-collection-header` (`dist/collection.js`) or `.dk-toolbar`.
- **View switchers & single-choice filters:** `.dk-tabs` (`dist/tabs.js`), with
  `role="tablist"` for views or `role="radiogroup"` for filters.
- **Multi-select from a vocabulary:** `.dk-tag-input` (`dist/tag-input.js`).
- **Dialogs:** `<dialog class="dk-dialog">` + `dist/dialogs.js`. For async
  content, always use `dakitDialogs.openWhenReady(trigger, load, render)` so
  dialogs never open half-loaded.
- **App shell & list–detail:** `.dk-shell` (`dist/shell.js`) for 4+ route apps
  or `.dk-shell--topbar` for 2–3 routes; `.dk-split` (`dist/split.js`) for
  master-detail views.
- **Empty & error states:** always provide `.dk-empty` with explanation + next
  action, and inline `.dk-callout--danger` / field errors with a retry action.
- **Concise copy:** metric label (with clear month, period, and unit where
  applicable) plus value plus at most one comparison in `.dk-stat__meta`; no
  gratuitous comments or visible "Semantics" / "Methodology" sections repeating
  UI labels or internal calculation definitions; `<details class="dk-details">`
  only where supporting context is genuinely useful; warnings only when
  actionable with a fix.

## 4. Workflow for every UI task

1. Read `skills/mobile-first/SKILL.md` and build the `375px` layout first.
2. Verify in both `light` and `dark` themes.
3. Run `skills/design-review/SKILL.md` as an independent review gate before
   merging.
