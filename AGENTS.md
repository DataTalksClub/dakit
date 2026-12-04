# dakit — working rules

A dependency-free, token-driven design system (MIT licensed). Tokens in,
CSS/JS out; the build is the reviewer.

## The layer rule (non-negotiable)

- `tokens/primitives.json` — raw ramps and scales. Nothing outside this repo
  may reference a primitive token.
- `tokens/semantic.json` + `tokens/themes/dark.json` — roles. Applications and
  `css/components.css` use **only** these (`--dk-text-muted`, `--dk-danger-bg`…).
- Never hardcode a hex value in `css/`. If a style needs a color the semantic
  layer doesn't have, add the role to the token files instead — in both themes.

## Changing tokens

1. Edit `tokens/*.json` (a new primitive needs a reason; a new role needs both
   a light and a dark value and at least one real use).
2. If text can sit on it, add the pair to `tokens/contrast.json`.
3. `node build.mjs` — it must pass: aliases resolve, dark remaps every role it
   overrides, all contrast pairs meet WCAG AA. Fix the tokens, never the
   minimums.
4. Update `docs/` when the change is user-facing (a new role, a renamed token,
   a new component).

## Dark theme

Dark is a remap of the same roles, not a second design. Every key in
`tokens/themes/dark.json` must exist in the light theme (build-enforced).
Test changes in both themes — `showcase.html` has the toggle.

## Type, space, radius

Use the scales: `--dk-text-*`, `--dk-leading-*`, `--dk-space-*` (4px grid),
`--dk-radius-*`, `--dk-size-*`. No ad-hoc `13.7px`, no margins outside the
grid. Mono (`--dk-font-mono`) for quantities, timings, IDs, and code — data
should read as data, not prose.

## Rendered form spacing

When editing a stacked form, use the [browser spacing check](docs/guidelines.md#check-spacing-on-a-rendered-form)
on the app route. Inspect field-to-field and field-to-action gaps in both
themes and at phone widths. A component class on each input does not establish
spacing between field groups. Use the existing stack primitive for that job.

## Components

`css/components.css` stays small: only vocabulary that at least two projects
share. One-off styling belongs in the app. Class prefix `dk-`. Components must
render correctly in both themes with no theme-specific rules.

No accent borders or edge accents: ACCENT BORDERS ARE FORBIDDEN in dakit
and on every site using it — colored outlined alert/callout boxes, status-
or accent-colored borders/perimeters, colored left/side/top border accents,
stripes, rails, inset box-shadow accents. Borders are always NEUTRAL, 1px,
even on all sides (`--dk-border-default`, `--dk-border-control-hover`,
`--dk-border-strong`). Single-side neutral 1px dividers are fine. Status =
tinted background fill (`--dk-*-bg`) + text/icon/badge (badges are
fill-only). Selection = `--dk-accent-soft` fill with neutral border and
accent text. Single exception: the keyboard focus indicator (outline with
`--dk-focus-ring` on `:focus-visible`).

## Agent skills & UI workflow

All UI work in this repo and in projects consuming dakit must follow the skills
in `skills/`:

- `skills/dakit-usage/SKILL.md` — token layering, spacing scale, component
  selection, and action placement.
- `skills/mobile-first/SKILL.md` — 375px-first layout, 44px touch targets, zero
  horizontal overflow, and responsive patterns.
- `skills/design-review/SKILL.md` — mandatory independent designer-review gate
  after every UI task (desktop `1440x900` and mobile `375x844` screenshots in
  both light and dark themes; defaults to `CHANGES REQUESTED` until proven).

## Generated files

`dist/` is build output (from `tokens/` + `css/`). Edit the sources, rebuild,
commit both.
