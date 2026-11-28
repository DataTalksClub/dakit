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
2. **Spacing from tokens only:** every `margin`, `padding`, and `gap` is
   `--dk-space-1`..`--dk-space-8` (4px..40px), a semantic spacing role
   (`--dk-gap-control` 12px, `--dk-gap-block` 16px, `--dk-gap-section` 24px,
   `--dk-pad-cell` 8px 12px, `--dk-pad-panel` 16px, and the page gutter
   `--dk-pad-page` 16px / `--dk-pad-page-wide` 24px), or a `calc()` of them.
   The only raw values are `0` and the `1px` hairline: no `6px`, no `10px`,
   and no `8px` where `var(--dk-space-2)` says the same. Between two blocks
   exactly one declaration draws the space. `scripts/check-scale.mjs`
   enforces it (`--strict` for a new app, `--baseline` for existing debt).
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
- **Empty, loading, error & validation states** (`docs/guidelines.md`
  "States"): always provide `.dk-empty` with an explanation and one next
  action, inline `.dk-callout--danger` / `.dk-field-error` with a retry
  action, and `.dk-spinner` or `aria-busy` for loading. Nothing opens or
  pops in half-loaded.
- **Density & hierarchy** (`docs/guidelines.md` "Density & visual
  hierarchy"): one filled primary per view, one vertical axis for labels and
  titles, and a toolbar in the order search and filters, create, secondary
  actions.

## 4. Workflow for every UI task

1. Read `skills/mobile-first/SKILL.md` and build the `375px` layout first.
2. Verify in both `light` and `dark` themes.
3. Run `skills/design-review/SKILL.md` as an independent review gate before
   merging.
