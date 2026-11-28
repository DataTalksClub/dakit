# Usage guidelines

How to use the tokens well. The token files say what exists; this says when
and why. Examples use the `.dk-*` components from `css/components.css`.

## Layout & spacing

### Mobile-first by default

Design and implement every screen at **375px first**, check it again at
**360px** (the narrowest common Android width), then layer desktop
enhancements above `820px`:

- **Single-column flow first.** Stack sections, form fields, and split panes
  vertically by default; introduce multi-column grids or side-by-side panes
  only when the viewport has room (`> 820px`).
- **Zero horizontal overflow.** No element may widen the document at 360px
  or 375px: `document.documentElement.scrollWidth` never exceeds
  `window.innerWidth`. Long URLs, IDs, and code chips wrap
  (`min-width: 0` and `overflow-wrap: anywhere` on the flex or grid child
  that holds them) or scroll inside their own container (`overflow-x: auto`
  on code blocks and wide tables; never on `body`).
- **44px touch targets.** Every interactive control (buttons, inputs,
  selects, tabs, nav links, checkboxes via `label.dk-check`) is at least
  `--dk-size-touch` (44px) tall on coarse pointers and viewports `≤ 820px`,
  with `--dk-space-2` or more between adjacent targets so a thumb cannot
  hit the neighbour.
- **Tables become rows.** A dense multi-column table degrades at `≤ 820px`
  into labelled rows, each cell showing its column name, or scrolls inside
  its own container. No column is reached by scrolling the page sideways.
- **Dialogs become sheets.** At `≤ 820px` a `.dk-dialog` is a full-screen
  sheet with its foot pinned to the bottom (see "Dialogs").
- **Safe action wrapping.** Toolbars and button clusters wrap cleanly; primary
  actions stay easy to reach without floating action buttons.

### The 4px spacing scale

Spacing comes from tokens. Every `margin`, `padding`, and `gap` is a
`--dk-space-*` step, a semantic spacing role, or a `calc()` of them. The
only raw values allowed are `0` and the `1px` hairline that seats a border
inside a grid-sized box (`.dk-badge`'s `padding: 1px var(--dk-space-2)`).
Never write `6px`, `10px`, `14px`, or `18px`, and never an on-grid `8px`
where `var(--dk-space-2)` says the same thing.

| Token | Value | Typical use |
|---|---|---|
| `--dk-space-1` | 4px | Tight inline icon-to-label gap, compact track padding |
| `--dk-space-2` | 8px | Vertical cell padding, tight stack, chip gaps |
| `--dk-space-3` | 12px | `--dk-gap-control`: gap between adjacent controls, horizontal cell padding |
| `--dk-space-4` | 16px | `--dk-gap-block`, `--dk-pad-panel`: card padding, space above/below blocks |
| `--dk-space-5` | 20px | Generous card padding or form section breathing room |
| `--dk-space-6` | 24px | `--dk-gap-section`: space between page sections; `--dk-pad-page-wide`: the page gutter above 820px |
| `--dk-space-7` | 32px | Major vertical separation (auth/empty-state hero breathing room) |
| `--dk-space-8` | 40px | Outer page top/bottom breathing room on standalone pages |

**Proximity rule:** inner gaps must be smaller than outer gaps. If items inside a
card are separated by `space-4` (16px), cards themselves must be separated by at
least `space-5` or `space-6` (20–24px) so the eye reads groups effortlessly.

The scale alone does not keep a rhythm. Four rules do:

- **One gap between two blocks, never two.** Exactly one declaration draws
  the space between adjacent blocks: the parent's `gap` (a `.dk-stack`) or
  one margin on the later block. Never both, and never a margin on each.
  Margins do not collapse inside flex and grid containers, so they add to
  the gap and to each other; that is how 16px becomes 32px between sections
  while 8px separates what belongs together.
- **Vertical rhythm.** A heading sits closer to the content it introduces
  than to the block before it: `space-1` to `space-2` from a heading to its
  content, `gap-block` to `gap-section` from the previous block to the
  heading. A section's last block carries no bottom margin; the section gap
  above the next heading does that job.
- **Card and panel padding.** A bordered panel or card pads with
  `--dk-pad-panel` (16px) on all sides. When its content is a table or
  divided rows, the cells pad with `--dk-pad-cell` and the panel itself
  with none; a heading or a header or footer band inside it sits in a band
  padded `var(--dk-space-3) var(--dk-space-4)` (`.dk-form-actions`,
  `.dk-callout`) or `var(--dk-gap-block) var(--dk-space-4)`
  (`.dk-table-footer`): 16px at the sides, like `--dk-pad-panel`, so it
  lines up with every other panel. Nothing inside a panel sets an outer
  margin.
- **Page gutters.** `--dk-pad-page` (16px) between the viewport edge and the
  content up to 820px, `--dk-pad-page-wide` (24px) above it, written as
  `padding-inline`:

  ```css
  .page { padding-inline: var(--dk-pad-page); }
  @media (min-width: 821px) { .page { padding-inline: var(--dk-pad-page-wide); } }
  ```

  Inside the app shell a page adds no gutter of its own: `.dk-main` already
  has one (`--dk-pad-page` up to 820px, its own 24px × 32px frame above). A
  bar above the page uses the same two roles for its inline padding, so its
  wordmark and the page content share an edge.

`scripts/check-scale.mjs` enforces the scale: a raw px off the grid fails,
and with `--strict` any raw px beyond `0` and `1px` fails, with the token
to write in the message. `npm run check-scale` runs the strict grade over
this repository (`docs/adoption.md`, "Scale enforcement").

- Page content maxes out at `--dk-size-content-max` and centers; dense
  operational screens may use the full width when the data needs it.
- Shell widths: `--dk-size-sidebar` (240), `--dk-size-rail` (56),
  `--dk-size-topbar` (48); popovers `--dk-size-menu` (256) and
  `--dk-size-panel` (384); reading/queue surfaces `--dk-size-measure` (896);
  the list pane of a list–detail split `--dk-size-split-list` (320, see
  `docs/list-detail.md`).
- Control heights: `sm` 28 (toolbars, table rows), `md` 34 (default), `lg` 40
  (page-level actions). Never below 44px touch targets on anything usable from
  a phone.

### Spacing by role

Pick the role, not a number. The semantic aliases resolve to the 4px grid:

| Token | Value | Between |
|---|---|---|
| `--dk-gap-control` | 12 | two adjacent interactive controls, side by side or wrapped |
| `--dk-gap-block` | 16 | a block (table, panel, empty state, form) and the controls before or after it |
| `--dk-gap-section` | 24 | page sections |
| `--dk-pad-cell` | 8 12 | table cells and divided rows |
| `--dk-pad-panel` | 16 | inside a bordered panel or card |
| `--dk-pad-page` | 16 | the viewport edge and the page content, up to 820px |
| `--dk-pad-page-wide` | 24 | the same above 820px |

The roles are the same in both themes: spacing is layout, not colour, so
none of them has a dark value.

A control that sits inside a block's header or footer band uses the band's
padding instead of `gap-block`.

### Layout primitives

- `.dk-stack` stacks children at `gap-block`; `--tight` (8) and `--section`
  (24) change the step. Set `--dk-stack-gap` for anything else on the grid.
- `.dk-cluster` is a wrapping row at `gap-control`: button groups, filter
  rows, chip lists.
- `.dk-toolbar` is the one bar above a register: search and filters first,
  then the create action right after them (see "Action placement"), then
  the count and secondary actions in `.dk-toolbar__end` (pushed right). No "N shown" count when
  the heading already states it — a count is said once. It wraps
  as a unit and keeps `gap-block` below. Never stack a separate action row
  above a filter row.
- `.dk-table-footer` (alias `.dk-panel__footer`) is the register's last band:
  counts, "Load more", pagination. It lives inside the bordered container,
  never flush under it.

### Views and filters

A view switcher or a single-choice list filter (All / Handled / Failed, an
owner, Upcoming / Sent) is always the segmented control `.dk-tabs`
(`docs/segmented.md`): one track, the selected segment in the selection
fill, an optional `.dk-count` inside. Never a row of separate pill buttons
or an underline. Use `role="radiogroup"` for a filter, `role="tablist"` for
in-page views, a `<nav>` of links with `aria-current` for routes.

### Dialogs

`<dialog class="dk-dialog">` with `.dk-dialog__head`, `.dk-dialog__body`,
`.dk-dialog__foot`. The default width is 560px; a wider dialog sets
`--dk-dialog-width` rather than `width`, so the phone sheet still wins. The body scrolls; head and foot stay. The foot puts the
primary at the end with Cancel before it; a destructive action goes first
and is pushed to the start (`margin-right: auto`). At ≤820px a dialog is a
full-screen sheet with the foot pinned to the bottom.

Load `dist/dialogs.js` once per page and the backdrop dismisses the dialog:
a click on the dialog element itself (only the backdrop can produce one,
which is why the panel keeps `padding: 0`) closes it. A press that starts
inside the panel never dismisses, so text selection is safe; Escape keeps
its native behavior.

A dialog that needs server data never opens half-loaded: load first, open
when the content is ready, and let the trigger show it is busy meanwhile.
Use `dakitDialogs.openWhenReady(trigger, load, render)` from the same file;
it handles the busy trigger (`aria-busy`, same size, spinner after 150ms),
the double-click guard, the `.dk-loading` overlay for slow loads, Escape to
cancel, and the error toast with Retry. See `docs/dialog-loading.md`.

### Touch

At ≤820px or on a coarse pointer, `.dk-button`, `.dk-input`, `.dk-select`
and `.dk-textarea` grow to `--dk-size-touch` (44). Checkboxes keep their
16px look; wrap them in `label.dk-check` so the label is the 44px target.

### Counts and metrics

No vanity metrics (principle 4 in `docs/principles.md`). A working screen
leads with its actionable list, not a stat strip or KPI tiles restating it.

- Do: `Review 7 open items` as the button, then a "Needs attention" register
  where every row has its fix.
- Do: one count in the register heading (`Review queue · 503`), or none.
- Don't: tiles for Total / Upcoming / Drafting / Scheduled above the list,
  zero tiles, or the same number in the header, the toolbar ("503 shown")
  and a tile.
- Exception: a performance view where the numbers are the content (campaign
  opens, clicks, CTR) uses one `.dk-stat-strip`, and each figure shows its
  comparison or trend in `.dk-stat__meta`.

## Typography

| Token | Use |
|---|---|
| `text-page` (32) | one per page, the h1 |
| `text-xl` (22) | h2, major sections |
| `text-lg` (16) | h3, card headings |
| `text-body` (14) | body copy, default |
| `text-md` (13) | inputs, buttons, table body |
| `text-sm` (12) | labels, hints, secondary UI |
| `text-xs` (11) | chips, badges, table headers |

- Headings use `weight-semibold` (bold only for h1), tight leading, and
  `--dk-text-heading`. Body text uses `--dk-text-primary`.
- Never resize below `text-xs`; if it doesn't fit, the layout is doing too
  much. Never style with color alone — pair muted/faint text with weight or
  size so it still reads in grayscale.

## Color

- **One accent per screen.** Accent marks interactive and primary things:
  primary buttons, links, active states, selection. If two unrelated elements
  on a screen both shout in accent, one of them shouldn't.
- **Status colors report status:** `success` (done, healthy), `warning`
  (due, degrading), `danger` (overdue, failed, destructive), `info` (neutral
  attention). Outside a status, they don't appear — status hues are for status
  only, system-wide.
- Status comes as a pair — `text` on `bg` — and the build verifies each pair.
  Badges are fill-only (no colored border). Don't mix a status text onto an
  unrelated background.
- Muted/faint text for supporting content; `bg-muted`/`bg-hover` for subtle
  surfaces; `bg-inset` for code and embedded blocks.
- **Borders: ACCENT BORDERS ARE FORBIDDEN.** Borders are always NEUTRAL, 1px,
  even on all sides (`border-default` by default, `border-strong` when the edge
  needs to survive a busy background, `border-control-hover` on hover). No
  colored outlined alert/callout boxes, no status- or accent-colored borders,
  and never a thicker or colored single edge — no left stripe, top bar, rail,
  marker column, or inset box-shadow as status or selection. Single-side
  neutral 1px dividers are fine.
- Selection is `--dk-accent-soft` fill with neutral border and accent text.
  Status is a tinted background fill (`--dk-*-bg`) plus `dk-badge` (fill-only)
  or `dk-dot` plus text.
- Single exception: the keyboard focus indicator (`outline: 3px solid
  var(--dk-focus-ring)` with `outline-offset: 2px` on `:focus-visible`).

So status is a fill and words, and the edge of whatever reports it stays
neutral. A row shows a fill-only badge, or a dot and text; a region shows the
tinted callout, whose own border is transparent:

```html
<span class="dk-badge dk-badge--warning">Due soon</span>
<span><span class="dk-dot dk-dot--danger" aria-hidden="true"></span> Failed</span>

<div class="dk-callout dk-callout--danger" role="alert">
  <div class="dk-callout__body">
    <div class="dk-callout__title">Couldn't save the schedule</div>
    Try again.
  </div>
</div>
```

Never a status or accent border, a left stripe, a top bar, a rail, or a
coloured outline. `scripts/check-borders.mjs` fails each of them.

## Buttons

- One primary (`--primary`) action per view. Everything else is
  `--secondary`; destructive actions are `--danger` and live away from the
  primary. Sizes: `--sm` in toolbars and tables, default in forms,
  `--lg` for page-level actions.
- Disabled is one role-based treatment for every variant: `--dk-bg-muted`
  fill, `--dk-text-muted` text, 1px `--dk-border-default`, no hover, no
  opacity. Opacity over the accent read as an enabled variant in dark, and a
  disabled primary (say, Authorize behind an acknowledgement) must be
  unmistakable in both themes. The label still names the action.

## Action placement

Where a "New", "Add", "Refresh" or "Export" goes. A big "+ New schedule" in
the page header's top-right corner sits across the screen from the list it
creates into: the eye that reads "Schedules" has to travel up to 1,500px
to find it, users look at the left of the screen far more than the right,
and a web page's corner is no Fitts's-law edge. Design systems that put
the primary action in the page header (Polaris, Primer, Atlassian) assume
the header sits right on the list. Once a description, tabs or a card
border sits between them, the action belongs on the collection, the way
Carbon's table toolbar and Linear's column "+" do it.

1. **The page header is for orientation, not actions.** `.dk-page-header`
   holds the title, the description and, at most, page-scoped view
   switches. Create, refresh and export never sit in its top-right corner.
   A record's detail page may keep actions on that record (Mark done, Edit)
   there.
2. **A create action belongs to the collection it creates into.** Put it in
   that collection's header, right after the title (`Schedules [+ New
   schedule] ... 7 schedules`). For a board or table, put it in the toolbar
   directly above the rows, after any filter or view tabs that scope it. A
   filtered collection creates into the filter's scope.
3. **Label it with a verb, a noun and a leading plus** ("+ New schedule",
   "+ Add entry"), on the small button. A page has one filled primary; any
   other create on the same page is `--secondary`.
4. **Secondary collection actions trail the same header**: meta (a count)
   first, then secondary actions (refresh, export, an Archive view switch).
   More than three go into a "..." menu. An icon-only one carries an
   `aria-label`.
5. **Empty collections repeat the create action** as a secondary button in
   the empty state (`.dk-empty__actions`: "Create the first schedule"). The
   header button stays where it is, so the location never moves.
6. **Recovery actions live where the failure is shown.** An unavailable
   state carries its own "Try again"; it is not a page-level Refresh.
7. **Destructive actions never share the create slot.** They go on rows, in
   a selection bar or on the detail page, with confirmation.
8. **Keyboard: `c` presses the page's one create button.** That button
   carries `data-dk-create`, `aria-keyshortcuts="c"` and a title ending in
   "(C)". The shortcut is ignored while the user is typing, with a modifier
   held, on key repeat or while a dialog is open. With tabs, give each tab's
   create the shortcut: only the visible one is pressed.
9. **Mobile has no floating action button.** The collection header wraps
   with the title and create staying together; the create keeps its label
   at the 44px touch target, and secondary actions may collapse to icons.
10. **Use the component, never a hand-rolled placement.**
    `.dk-collection-header` with `__lead` (`__title` + the create) and
    `__trail` (`__meta` + secondary actions). `dist/collection.js` builds
    it: `dakitCollection.header({ title, meta, create, actions })`,
    `dakitCollection.createButton({ label, onClick })`, and the string
    twins `headerMarkup()` / `createButtonMarkup()` for surfaces rendered
    from markup. Inside a `.dk-split__head` or `.dk-toolbar`, use `__lead`
    and `__trail` directly.

```html
<header class="dk-collection-header">
  <div class="dk-collection-header__lead">
    <h2 class="dk-collection-header__title">Schedules</h2>
    <button type="button" class="dk-button dk-button--primary dk-button--sm dk-collection-create"
      data-dk-create aria-keyshortcuts="c" title="New schedule (C)">
      <span class="dk-collection-create__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></span>
      <span>New schedule</span>
    </button>
  </div>
  <div class="dk-collection-header__trail">
    <span class="dk-collection-header__meta">7 schedules</span>
  </div>
</header>
```

## Forms

- Every field: `dk-label` above, control, then `dk-hint` when the label
  can't carry the explanation. Labels are sentence case.
- Quantities, timings, IDs, and anything copy-pasteable render in
  `dk-mono`/`--dk-font-mono`.
- Mono is for machine values only (ids, timestamps, durations, expressions,
  tokens). Labels, prose, counts, headings and dialog titles are sans. Mono
  maxes at `weight-medium` (500): only 400/500 ship, and the font face maps
  bolder requests to 500 rather than synthesizing a smeared bold.
- Validation follows "States": `danger` for an error that blocks the
  submit, `warning` for "proceed with care", the message in
  `.dk-field-error`, text alongside colour and never colour alone.

## Density & visual hierarchy

A working screen answers one question. Everything on it is there to be read
in that order or acted on, and nothing competes with anything else.

- **One register per view.** Show one dominant question or list. Use
  `space-4` inside panels and `space-6` between sections; avoid cramming
  multiple competing headers, stat strips, or nested cards onto one screen
  ("Counts and metrics" names the one exception).
- **One primary action per view.** One filled `--primary` button: the page's
  create action or its submit. Everything else is `--secondary`, and a
  destructive action is `--danger`, kept away from the primary. A view with
  two filled buttons has none ("Action placement" says where it goes).
- **Hierarchy by step, not by variety.** A level is one text step and one
  weight (`text-xl` semibold for h2, `text-lg` semibold for h3, `text-body`
  regular for copy). A fourth level is not invented with colour, all caps,
  or letter-spacing, and a paragraph is never bold to make it matter.
- **Density is set per region, not per element.** A toolbar and the rows it
  controls are `--sm` (28px) throughout; a form uses the default size
  (34px); `--lg` (40px) is for a page's one primary action. On a phone every
  one of them is a 44px target.

### Aligned edges

- Text, labels, icons, and row titles start on one vertical axis, the
  panel's left padding edge. Nothing is nudged in by 2 or 4px to look
  centred; an icon in a row sits in a fixed-width slot so every label after
  it still starts on the axis.
- Numbers and mono quantities are right-aligned in tables so decimals and
  units scan vertically. Text columns and status columns (a badge is text)
  are left-aligned.
- Icons, avatars, and inline controls sit on the row's centre axis
  (`align-items: center`).
- The controls in one toolbar share one size, so they line up top and
  bottom; a taller control goes on its own line, not between them.
- Related controls read as one group by proximity: the gap inside a group
  (`gap-control`, 12px) is smaller than the gap between groups (`gap-block`,
  16px, or more).

### Toolbar order: search and filters, create, secondary

A register's `.dk-toolbar` reads left to right in the order people use it:

1. **Search, then filters or view tabs.** The search `dk-input`, a
   `dk-select` per filter, `.dk-tabs` for a single-choice view. They scope
   the collection, so they come first.
2. **The create action**, right after what scopes it: `+ New schedule` on
   the small button, the page's one filled primary. A filtered collection
   creates into the filter's scope.
3. **Secondary actions** in `.dk-toolbar__end`, pushed right: the count said
   once, then refresh and export; past three, a "..." menu.

Never stack a separate action row above a filter row, and never move create
to the page header's corner. On a phone the toolbar wraps: search and
filters on the first line, create with them or directly under, secondary
actions last, every control a 44px target.

### Tables

- Tables are the default data surface: `text-md` body, `text-xs` uppercase
  `border-default` headers, row hover via `bg-hover`, cells padded with
  `--dk-pad-cell`.
- Status in tables is a `dk-badge` or `dk-dot` + text, never colour alone
  and never a bare coloured cell.
- At `≤ 820px` a dense multi-column table becomes labelled rows (each cell
  shows its column name) or scrolls inside its own container.

## States: empty, loading, error, validation

A view that fetches, filters, or submits has four states besides its data.
They are designed with the data state, not after it.

### Empty (`.dk-empty`)

- Every collection, search result, and detail pane has one. Say why nothing
  is shown ("No schedules yet", "No matches for 'foo'") and offer one safe
  next action: "Create the first schedule" for a new collection, "Clear
  filters" for a search that found nothing.
- Never a blank box, a bare "No data", or a false `0` summary tile. An
  empty pane in a list–detail split says what to pick.
- The create action in an empty state is a `--secondary` button; the
  header's create stays where it is, so its location never moves.

### Loading

- **Nothing opens half-loaded.** A dialog that needs server data opens only
  once its content is ready: `dakitDialogs.openWhenReady(trigger, load,
  render)` keeps the trigger busy meanwhile (`aria-busy`, same size, a
  spinner after 150ms, the `.dk-loading` overlay for a slow load) and
  handles the error toast with Retry (`docs/dialog-loading.md`).
- **One indicator per region.** A list or page that replaces its content
  shows one `.dk-spinner` where the content will be. A refresh that keeps
  the old content marks the region `aria-busy="true"` and changes nothing
  else. `.dk-loading` is the modal one, for a load that blocks the page;
  `.dk-skeleton` is only for a layout the user already knows. Never a
  stack of grey placeholder cards.
- **No layout jump.** The loading state reserves the space the content will
  take.
- **Nothing pops in late.** No field-by-field appearance, no buttons that
  enable a moment later, no image-less avatars that flash.

### Error

- An error is shown where the action or fetch failed: `.dk-callout--danger`
  (`--dk-danger-bg` + `--dk-danger-text`) for a region, `.dk-field-error`
  under a field.
- Plain, specific copy that says what happened and what to do ("Couldn't
  save the schedule. Try again."), with the recovery action right there.
  Never a page-level Refresh standing in for it, never a raw stack trace; a
  reference ID may follow, in mono.
- A failed region leaves the rest of the page working; a failed page keeps
  its header and shows the callout.
- An error is never swallowed, and a failed submit never clears what the
  user typed.

### Validation

- Validate when the user leaves a field (`blur`) and again on submit, never
  while they are still typing into a field they have not left.
- An invalid field keeps its label and its value, gets `aria-invalid="true"`,
  and shows the message in `.dk-field-error` (`space-1` below the control),
  wired with `aria-describedby`. Colour is never the only sign: the message
  says what is wrong and how to fix it ("Due date is required", "Ends must
  be after starts").
- A failed submit focuses the first invalid field; with more than one error
  it also shows a `.dk-callout--danger` summary above the form.
- `danger` is an error that blocks the submit; `warning` is "proceed with
  care", a value that is valid but surprising.
- While a submit is in flight its button is busy (`aria-busy="true"`, label
  kept), so it cannot be sent twice; when the request fails, the button
  comes back with the error.

## Motion

Reduced-motion aware (base.css handles the reset). Any transition is
120–260ms; nothing bounces. If motion doesn't communicate state, cut it.

## Dark theme

Design once, verify twice: every screen must be checked in both themes before
shipping. Never fork a component per theme — if the dark rendering is wrong,
the token mapping is wrong; fix the token.
