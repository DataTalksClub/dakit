# dakit

A lightweight, dependency-free, token-driven design system for web applications
and client deliverables. Plain CSS, W3C DTCG JSON tokens, accessible vanilla JS
primitives, self-hosted fonts, and built-in agent skills — licensed under MIT.

## Why dakit?

- **Zero runtime dependencies:** Ships plain CSS (`dist/dakit.css` or
  `dist/tokens.css`), ES modules, and self-hosted Inter + IBM Plex Mono fonts.
  No framework lock-in and no third-party CDN requests.
- **Build-enforced quality:** `node build.mjs` resolves every token alias,
  verifies dark-theme parity, checks WCAG AA contrast on every text/background
  pair in both themes, and enforces neutral-border and spacing-scale rules.
- **Calm, legible defaults:** Neutral surfaces, one primary accent, status hues
  reserved strictly for status, and monospace typography for data and IDs.
- **Mobile-first & accessible:** Built for `375px` viewports first, with
  `44px` (`--dk-size-touch`) touch targets, full-screen mobile dialog sheets,
  keyboard navigation, and `:focus-visible` outlines.
- **First-class dark theme:** Dark mode is a token remap of the same semantic
  roles — never a separate stylesheet or per-component override.
- **Agent-ready:** Includes `skills/` (`dakit-usage`, `mobile-first`,
  `design-review`) and `AGENTS.md` so AI coding agents follow the system and run
  an independent visual review before merging UI changes.

## Quick start

### 1. Install or vendor

Install from a local path or git URL (then files live under the package's
`dist/`), or vendor the built files into your project:

```bash
node build.mjs
node scripts/sync.mjs --dest path/to/app/static/dakit
```

Vendoring writes `dakit.css`, `tokens.css`, `theme-dtc.css`, the JS modules and
`fonts/` directly into the destination (no `dist/` subfolder), plus a
`dakit.lock.json`. Paths below use `path/to/dakit/` for that directory; when
using the package directly, add `dist/` after it.

### 2. Include the stylesheet

```html
<link rel="stylesheet" href="path/to/dakit/dakit.css">
```

If you only want the CSS custom properties without base resets or `.dk-*`
component classes, import `tokens.css` instead.

Optional brand themes (such as the included DataTalks.Club theme) layer after
`dakit.css`:

```html
<link rel="stylesheet" href="path/to/dakit/theme-dtc.css">
<!-- set data-brand="dtc" on <html> -->
```

### 3. Add the theme boot script

Place this in `<head>` before first paint so there is no flash of the wrong
theme (falls back to OS preference when no choice is stored):

```html
<script>
  const stored = localStorage.getItem("dakit-theme");
  document.documentElement.dataset.theme =
    stored === "dark" || stored === "light"
      ? stored
      : (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
</script>
```

Toggle themes by setting `document.documentElement.dataset.theme = "dark"` (or
`"light"`) and persisting under `dakit-theme`. For JS consumption:

```js
import { light, dark, primitives } from "dakit/tokens";
```

### 4. Explore the showcase

Build the bundle and open `showcase.html` (plus `showcase-shell.html`,
`showcase-split.html`, and `showcase-device.html`) in a browser to inspect
every token, component, and interactive state in light and dark themes:

```bash
npm run build
```

## Structure

```
tokens/
  primitives.json          raw ramps & scales — internal only, never for app use
  semantic.json            light-theme roles (bg, text, border, accent, status…)
  themes/dark.json         dark-theme remaps of the same roles
  themes/dtc.json          optional DataTalks.Club brand theme override
  contrast.json            WCAG AA pairs verified at build time in both themes
css/
  base.css                 reset + element defaults
  components.css           .dk-* components (buttons, fields, cards, chips, tables, dialogs…)
  shell.css                app shell: sidebar, icon rail, topbar, drawer, menus
js/
  dialogs.js               <dialog> backdrop dismissal + openWhenReady
  shell.js                 shell behaviour: collapse, drawer, popovers, counts, theme, copy
  split.js                 list–detail split: keyboard nav, focus per pane, resize grip
  tabs.js                  segmented control keyboard: roving tabindex, arrow keys
  tag-input.js             multi-select combobox: chips + filtered listbox
  collection.js            collection header & keyboard shortcut ('c') helpers
  device-code.js           device-login code normalize/format (ES module)
  avatar.js                initials + optional photo avatar (ES module)
  record.js                record detail: head, next step, facts, disclosures, More menu
skills/
  dakit-usage/SKILL.md     token rules, spacing scale, and component usage guidance
  mobile-first/SKILL.md    375px-first layout, 44px touch targets, responsive patterns
  design-review/SKILL.md   mandatory desktop + 375px visual & token review gate
docs/                      principles, token model, guidelines, component specs, migration notes
fonts/                     self-hosted Inter + IBM Plex Mono (SIL OFL)
dist/                      generated bundle: dakit.css, tokens.css, theme-dtc.css, JS modules
build.mjs                  tokens -> dist/; validates aliases, dark coverage, contrast & rules
showcase*.html             living style guides for components, shell, split & device auth
```

## Build & checks

```bash
npm run build   # builds dist/ and verifies aliases, theme coverage, WCAG contrast & CSS rules
npm test        # runs static rule tests and unit tests, plus Playwright behaviour tests when Playwright is installed (otherwise those are skipped with a notice; set `PLAYWRIGHT_MODULE` or `npm i -D playwright`)
```

## Check rendered forms

Use the [browser spacing check](docs/guidelines.md#check-spacing-on-a-rendered-form)
to find missing gaps between form fields and submit actions in an app. It
measures the visible form against Dakit tokens on desktop and on a phone.

## Rules in one breath

Applications use **semantic tokens only** (`--dk-text-muted`, `--dk-danger-bg`),
never primitive ramps or raw hex. Color carries status, not decoration: one
accent, neutral `1px` borders only (no accent borders), everything on the `4px`
space grid, mobile-first at `375px` with `44px` touch targets, and WCAG AA
contrast in both themes.

## License

[MIT](LICENSE)
