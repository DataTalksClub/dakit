# DataOps UI audit

A read-only audit of the DataOps frontend against dakit's spacing, hierarchy,
alignment, border and token rules, written for a follow-up. Nothing in
DataOps was changed.

## Scope and method

- **Snapshot:** `DataTalksClub/dataops`, commit `e82d2f39`, the `frontend/`
  tree (`git archive`; the working tree had unrelated staged changes).
  Every `file:line` below is that commit's.
- **What was measured:** dakit's three checkers run over the snapshot, plus
  reading of the files they point at:
  - `scripts/check-scale.mjs --strict frontend` (this dakit revision),
  - `scripts/check-borders.mjs frontend`,
  - `scripts/check-colors.mjs frontend`.
- **What was not done:** the app was not rendered and no e2e was run, so
  everything here is what the source states. Anything that needs a rendered
  screen (real overflow at 360px, which control has focus, what a half-loaded
  dialog looks like) is still open for the follow-up's first screenshots.

DataOps vendors dakit through `scripts/sync.mjs`; `frontend/src/dakit` is
stamped `0.2.0 0e283cd`, the same content as dakit `main`, so the kit itself
has not drifted. The drift is in the 21 app stylesheets (15,911 lines) that
layer after it.

## Summary

| Checker | Result |
|---|---|
| scale, strict | 990 findings: 350 off-grid px, 265 raw px `font-size`, 5 negative margins, 370 on-grid raw px |
| scale, with DataOps's baseline, default grade | passes: 620 baselined, 370 warnings, 8 obsolete entries |
| borders | passes |
| colours | passes |

Errors and on-grid raw px by file (errors are off-grid px, raw px `font-size`
and negative margins):

| File | Errors | On-grid raw px |
|---|---|---|
| `tasks-panels.css` | 99 | 38 |
| `planner.css` | 81 | 30 |
| `cards.css` | 80 | 40 |
| `editor.css` | 73 | 32 |
| `admin.css` | 66 | 15 |
| `knowledge.css` | 59 | 41 |
| `responsive.css` | 44 | 24 |
| `refinements.css` | 39 | 14 |
| `overrides.css` | 29 | 19 |
| `operations.css` | 23 | 12 |
| `base.css` | 19 | 9 |
| `chrome.css` | 8 | 12 |
| `finance.css` | 0 | 63 |
| `tasks-boards.css` | 0 | 16 |

Paths in the tables are under `frontend/src/styles/`.

DataOps's own rule is right and unread: "Use a 4px base rhythm. Normal
component gaps are 8, 12, 16, or 24px. The shared component radius is 6px"
(`frontend/DESIGN_SYSTEM.md:117-118`). The newer files (`finance.css`,
`tasks-boards.css`) are on the grid; the older ones are not.

## Spacing

**S1. Off-grid px in 350 declarations.** The most frequent values are
`gap: 6px` (32), `gap: 10px` (20), `gap: 5px` (15), `padding: 14px` (15),
`padding: 14px 16px` (12), `gap: 14px` (10), `padding: 10px 14px` (9),
`padding: 18px` (8), `padding: 13px 16px` (6) and `padding: 9px 10px` (6).
None is a `--dk-space-*` step, so no token can match them.

**S2. One job, 109 paddings.** The app writes 109 distinct raw px `padding`
values. Panels and cards alone use `14px 16px` (`admin.css:71`, `:280`,
`knowledge.css:87`, `:116`, `:132`, `base.css:161`), `13px 16px`
(`admin.css:85`, `:125`, `:233`, `:335`, `:361`, `:430`), `15px 16px`
(`admin.css:256`), `12px 14px` (`admin.css:458`, `:471`, `knowledge.css:468`,
`:487`, `tasks-panels.css:121`, `:185`), `10px 14px` (`base.css:181`,
`editor.css:598`, `planner.css:225`) and `18px` (`chrome.css:117`,
`editor.css:305`). dakit has two roles for this: `--dk-pad-panel` (16px) and
`--dk-pad-cell` (8px 12px).

**S3. On-grid but raw, 370 declarations.** `8px` (95), `4px` (77), `12px`
(76) and `16px` (53) are written as px where `var(--dk-space-2)` and friends
say the same and name the role. `finance.css` (63) and `tasks-boards.css`
(16) have no errors and only these.

**S4. Local tokens carry the px the checker cannot see.**
`--card-padding-x: 12px` (`base.css:23`) should be `--dk-space-3`;
`--card-content-inset` resolves to 13px (`base.css:24`) and is used as a
padding (`cards.css:67`), an off-grid value the checker reads as a variable.

**S5. The legacy controls are off-grid.** Element rules style every control
without a `dk-` class: `input`/`select`/`textarea` pad `7px 10px`
(`base.css:63`), `.tool-row-button` is 36px tall with `padding: 6px 10px`
(`base.css:77`, `:82`), and `.quiet-button`, `.icon-button`, `.primary-button`
share `gap: 6px; padding: 5px 12px` (`base.css:96`, `:99`). `.dk-input` is
34px with `padding: 0 var(--dk-space-3)`, so the two kinds of field do not
line up in one form.

**S6. Radius off the scale.** `border-radius: 8px` (`finance.css:835`) and
`--task-panel-radius: 12px` (`admin.css:627`); the scale is 4, 6, 10 and
full.

## Rhythm and gutters

**R1. Cards carry their own gap.** `.booking-detail-section .crm-card` sets
`margin-bottom: 8px` (`finance.css:838`), so every card including the last
brings the gap with it. A gap belongs to the parent (`.dk-stack`), and two
adjacent blocks are separated by one declaration.

**R2. Negative margins pay back a parent gap.** `.calendar-mobile-hint {
margin: -8px 0 0 }` (`overrides.css:41`) and `.workflow-board-scroll-hint {
margin: -2px 4px 0 }` (`overrides.css:30`) pull a hint against the gap above
it. The same trick is at `planner.css:216`, `refinements.css:37` and
`responsive.css:19`. The gap above is too large or the hint is in the wrong
container.

**R3. Three rules decide one gutter.** `.library-view` pads `32px`
(`base.css:140`), then `14px 14px 28px` at `≤ 820px` (`responsive.css:11`),
and `#main-content .view { padding: 0 }` (`shell.css:3`) outranks both for the
element that carries both classes (`frontend/index.html:95`). The gutter that
shows is the kit's `.dk-main` padding (24 × 32, re-declared at `shell.css:48`
for phones), so two of the three rules are dead and one of those is off-grid.
dakit now names the gutter: `--dk-pad-page` (16) and `--dk-pad-page-wide`
(24).

**R4. Fourteen viewport widths.** `820px` is used 48 times and dakit's
components switch there; the app's media queries also switch at 768 (5),
600 (5), 640 (4), 480 (3), 720 (2), 560 (2), 760, 620, 420 and 359, and
upwards at 601, 640, 821 and 960. `base.css:263` grows the retry button at
768px while the kit's touch rules start at 820px, so between 769 and 820 the
button is 44px but its neighbours are not.

## Type

**T1. 265 raw px `font-size`.** `12px` (101), `13px` (54), `11px` (40),
`14px` (28), `15px` (8): the `--dk-text-*` steps written as numbers, plus
steps the type scale does not have: `12.5px` and `13.5px` (`cards.css:123`,
`:212`, `editor.css:720`, `tasks-panels.css:720`, `:728`), `10.5px`
(`cards.css:148`, `:357`, `tasks-panels.css:687`), `11.5px`
(`knowledge.css:619`), `17px` (`refinements.css:60`).

**T2. Below the floor.** `font-size: 10px` (`editor.css:729`,
`tasks-panels.css:143`, `:398`) and `9px` (`planner.css:391`); dakit's
smallest is `--dk-text-xs`, 11px.

**T3. `body { font-size: 14px }`** (`base.css:37`) restates what the kit
already sets, as a number.

## Hierarchy and actions

**H1. Two button systems.** Surfaces use `primary-button` 45 times and
`dk-button--primary` 17 times. The legacy trio (`base.css:90-128`) has its
own size, padding and focus, no small or touch variant, and a disabled state
by opacity (`base.css:224-227`).

**H2. A second segmented control.** `.booking-section-nav button`
(`finance.css:796-821`) rebuilds the kit's selection look (`--dk-accent-soft`
fill, neutral border, accent text) with nine `!important` declarations, for
the job `.dk-tabs` does (`docs/segmented.md`).

**H3. Toolbars are per surface.** `.dk-toolbar` is used once; the filter and
action rows are built ad hoc. Not checked in rendering: whether search and
filters come before create and the secondary actions on each register.

What holds: of the three `.dk-page-header__actions` rows
(`frontend/src/surfaces/operations-overview.js:26`, `:40`,
`frontend/src/surfaces/knowledge/process-docs.js:486`), none holds a filled
primary.

## Alignment

**A1. Alignment by a 13px inset.** A heading above a stack of cards is pushed
in by `--card-content-inset` (`base.css:19-24`, `cards.css:67`) to land on
the cards' content edge. It is 13px because the card pads 12 and has a 1px
border, and it breaks for any panel on `--dk-pad-panel`. Shared padding
aligns; an inset only aligns the one case it was measured for.

**A2. Two icon buttons in one row.** `.icon-button` is 36 × 36
(`base.css:115-118`); `.dk-icon-button` is 32, 44 on touch.

## Borders, focus, disabled

**B1. Borders are clean.** The border checker passes: no accent or status
border, no stripe, no rail, no coloured outline. The one border that is not
1px is a neutral `inset 0 0 0 1.5px` ring (`planner.css:210`).

**B2. Three focus rings.** The kit's `outline: 3px` with `outline-offset: 2px`
(`base.css:54-55`); a `box-shadow: 0 0 0 3px` ring with `outline: none` on
legacy fields (`base.css:70-71`); and a `2px` outline at offset 0
(`bookkeeping.css:251`). A keyboard user meets a different indicator on
adjacent fields.

**B3. Disabled by opacity.** `opacity: 0.7` (`base.css:224-227`), `0.6`
(`bookkeeping.css:252`), `0.4` (`period-nav.css:67`). dakit's disabled state
is a muted fill with muted text and a neutral border, which reads the same in
both themes; opacity over the accent reads as an enabled control in dark.

## Token drift and parallel vocabularies

**D1. One name, two values.** `--content-width` is `56rem` (`base.css:16`)
and `var(--dk-size-content-max)` (`operations.css:317-318`).
`--cards-board-width` is `64rem` (`operations.css:284`) and
`var(--task-content-width)`, 72rem (`tasks-boards.css:853`, `admin.css:626`).
`--doc-gutter` is `56px` (`editor.css:833`) and `var(--dk-space-4)`
(`editor.css:1689`).

**D2. A parallel class for each kit state.**

| Job | DataOps class | Kit class | Difference |
|---|---|---|---|
| empty | `.empty-state` (`base.css:156-162`), 1 use | `.dk-empty`, 50 uses | `padding: 14px 16px`, muted fill |
| field error | `.field-error` (`base.css:231-248`), 13 uses | `.dk-field-error`, 5 uses | 13px at weight 600; the kit is `--dk-text-sm`, regular |
| status pill | `.surface-summary-state` (`base.css:193-202`) | `.dk-badge` | uppercase, letter-spaced, its own padding |
| region status | `.surface-summary` (`base.css:173-206`) | `.dk-callout--danger`, `--warning` | tint set by `data-summary-state`, `padding: 10px 14px` |

**D3. The kit is restyled per surface.** Six rules in `shell.css` restyle
`.dk-empty` (`shell.css:84-89`), five `.dk-main`, three `.dk-split`.
`responsive.css` carries 49 `!important`
declarations and `finance.css` 13. dakit's layers exist so an app overrides
without them (`docs/adoption.md`, "Cascade layers").

**D4. Four home-made modals.** At `≤ 820px` `.task-modal`, `.diff-modal` and
`.quick-form-overlay` become full-screen panels (`overrides.css:2-12`), and so
do `.workflow-modal-panel` (`responsive.css:45-51`) and `.lightbox`
(`overrides.css:13-20`). `.dk-dialog` is a sheet with its foot pinned at that
width; each of these repeats it with its own header height and padding.

## Mobile and touch

**M1. Touch targets by blanket rule.** At `≤ 820px` one rule forces
`min-height: 44px; max-height: none` onto every `button`, `select`, `input`
and `summary` inside `#main-content` (`shell.css:58-63`). The controls' own
rules stay at 32–36px (`base.css:77`, `:113-117`, `:216`), so the height
depends on where the control is rendered and on a `(pointer: coarse)`
duplicate of the rule.

**M2. Phone calendar rows are off-grid.** `grid-template-columns: 78px
minmax(0, 1fr); gap: 10px; padding: 9px 10px` (`responsive.css:23-28`).

**M3. A board that scrolls sideways.** `.ops-workflows-grid` is three
`minmax(272px, 78vw)` columns with `scroll-snap-type: x proximity`
(`responsive.css:39-41`) and a hint pulled up over the gap above it
(`overrides.css:27-32`). It is contained, so the page does not scroll, but a
phone shows one column and two-thirds of the next. To check in the follow-up
at 360px.

**M4. The phone gutter is 14px** (`responsive.css:11`) where the kit's is
16 (`--dk-pad-page`).

## States

**E1. Two error texts.** `.field-error` and `.dk-field-error` differ in size
and weight (D2), and `.form-feedback` is a third feedback block
(`base.css:173-248`) beside `.dk-callout`.

**E2. Disabled while pending.** The retry buttons dim to 0.7 while a request
is in flight (`base.css:224-227`), which is also how a control that can never
be enabled looks; the kit's busy state (`aria-busy`, label kept, spinner
after 150ms) says "working" and keeps focus.

**E3. Not verified.** Empty-state copy, half-loaded dialogs and layout jump on
load need the app rendered; the follow-up's first pass should screenshot each
surface's empty, loading and error state at 360px and 375px.

## What updating dakit changes for DataOps

- **The scale checker still passes with the current baseline** (620 baselined,
  370 warnings). Eight entries such as `gap: 1px` are no longer violations:
  the checker notes them and `--write-baseline` drops them.
  ```
  node frontend/src/dakit/check-scale.mjs --write-baseline frontend/scale-baseline.json frontend
  ```
- **Adopting `--strict`** fails all 990 until the baseline is rewritten under
  it: delete `frontend/scale-baseline.json`, then
  `node frontend/src/dakit/check-scale.mjs --strict --write-baseline …`.
  From there the ratchet drives every fix in this report.
- **Two roles arrive:** `--dk-pad-page` and `--dk-pad-page-wide` (R3, M4).
- **Two kit styles change by a pixel or two:** a select's text clearance is
  36px (was 34) and inline code pads with 4px (was 5).

## Suggested follow-up slices

In order of payoff against risk; each is one PR behind a re-baselined strict
run.

1. **`base.css`:** the legacy controls (S5), the two focus rings (B2), the
   local tokens (S4, D1) and the retry button (B3, E2). One file, and every
   surface inherits the fix.
2. **Gutters:** delete the dead `.library-view` paddings, put `.dk-main` and
   any standalone page on `--dk-pad-page` (R3, M4).
3. **Panels:** `admin.css` and `knowledge.css` onto `--dk-pad-panel` and
   `--dk-pad-cell` (S2), which also removes the 13px inset (A1).
4. **Type:** raw px `font-size` to `--dk-text-*`, starting with the 10px and
   9px text (T1, T2).
5. **Controls:** `.booking-section-nav` to `.dk-tabs` (H2), `primary-button`
   to `.dk-button--primary` (H1).
6. **Modals:** the four home-made sheets to `.dk-dialog` (D4).
7. **Breakpoints:** everything except 820px and the content widths (R4).
