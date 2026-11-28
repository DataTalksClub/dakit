# The token model

Three layers, one direction of dependency:

```
primitives.json          raw values. ramps + scales. no opinions.
      │  {gray.200}
      ▼
semantic.json            roles, light theme. the ONLY layer apps touch.
themes/dark.json   ───►  same roles, different values.
      │  build.mjs
      ▼
dist/tokens.css          :root { scales + light roles }  :root[data-theme="dark"] { dark }
```

## Naming

Token name = JSON key path with `-` separators, `dk-` prefixed:

| JSON path | CSS variable |
|---|---|
| `gray.200` | internal primitive; resolved at build time |
| `text.body` | `--dk-text-body` |
| `bg.page` | `--dk-bg-page` |
| `border.default` | `--dk-border-default` |
| `space.3` | `--dk-space-3` |

Semantic prefixes: `bg-`, `text-`, `border-`, `accent-`, `focus-`,
`success-`, `warning-`, `danger-`, `info-`, `shadow-`, `spinner-` and
`loading-` (the loading indicator and load-before-open timing, see
`docs/dialog-loading.md`), `tabs-` (the segmented control, see
`docs/segmented.md`), the spacing roles
`gap-` and `pad-` (aliases onto `space-`, see guidelines "Spacing by role"),
plus the scale groups `text-` (type sizes), `space-`, `radius-`, `size-`. If a name needs a second
dash-level to be understood (`bg-inset`, `text-on-accent`), that's fine; if it
needs three, the model is wrong.

Spacing roles are layout, not colour, so they are defined once in the light
theme and have no dark value: `gap-control`, `gap-block`, `gap-section`,
`pad-cell`, `pad-panel`, `pad-page` and `pad-page-wide`.

Two depths of the accent: `accent-default`/`accent-hover` are the accent as a
control — fills, links, strokes. `accent-deep`/`accent-deeper` are the accent
as a *field*: brand bands and hero gradients that carry white ink
(`text-on-deep`) rather than sit beside it. Both are the dark end of the blue
ramp in each theme, so white clears AA on them everywhere; build nothing
bright from them.

Borders are strictly neutral: `--dk-border-default`,
`--dk-border-control-hover`, and `--dk-border-strong`. Accent and status
borders are forbidden family-wide (no colored outlines, no edge stripes,
rails, or inset shadows). Status is communicated via tinted background fills
(`--dk-*-bg`) and text/badges, and selection via `--dk-accent-soft` fill.

## Aliases

Semantic values reference primitives with `{ramp.step}` using DTCG `$value`:

```json
"border": {
  "default": { "$value": "{gray.200}" }
}
```

A value may combine several references (`"{space.2} {space.3}"`, a padding
shorthand); each resolves in place. The build resolves aliases at build time
and fails on dangling references.
A role may alias another role (`"{accent.default}"`): it takes that role's
value in the same theme, so a dark override must repeat the alias.
Dark-theme values may also alias primitives (`{blue.400}`), and are validated
to override roles that exist in the light theme — dark is a remap, not new
vocabulary.

## Themes

Applied via `data-theme` on `<html>`; the boot script in the README falls back
to the OS preference before first paint. Emit only `:root` and
`:root[data-theme="dark"]` blocks — theme-specific component CSS is a bug.

## Contrast pairs

`tokens/contrast.json` lists every (fg, bg) role pair that can co-occur and
its minimum ratio (4.5 for text, 3.0 for large text/UI indicators). Alpha
backgrounds are composited over `bg.page` before measuring. The build prints
the full table; a failing row fails the build. Add a pair whenever you introduce
a role that text can sit on — an unchecked pair is an unchecked claim.

## Consuming tokens from JS

`dist/tokens.js` exports the resolved flat maps:

```js
import { light, dark, primitives } from "dakit/tokens";
```

Useful for canvas/SVG rendering and for tests that assert on colors.
