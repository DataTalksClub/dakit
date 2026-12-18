# Usage guidelines

How to use the tokens well. The token files say what exists; this says when
and why. Examples use the `.dk-*` components from `css/components.css`.

## Layout & spacing

### Mobile-first by default

Design and implement every screen at **375px first**, then layer desktop
enhancements above `820px`:

- **Single-column flow first.** Stack sections, form fields, and split panes
  vertically by default; introduce multi-column grids or side-by-side panes
  only when the viewport has room (`> 820px`).
- **Zero horizontal overflow.** No element may widen the document beyond `100vw`
  at 375px. Long URLs, IDs, and code chips wrap or scroll inside their own
  container (`overflow-x: auto` on code blocks and wide tables; never on `body`).
  An inline `code` chip stays whole on a wide screen; at `≤ 820px` it may
  break, so a long command in a sentence cannot widen the page. When the page
  scrolls inside the shell's `main`, measure `main.scrollWidth` too: the
  document can be exactly as wide as the screen while `main` scrolls sideways.
- **44px touch targets.** Every interactive control must offer a target of
  at least `--dk-size-touch` (44px) on coarse pointers and viewports
  `≤ 820px`. The rule is about the target, not the shape: a control that is
  a box (button, input, select, tab, nav row) is 44px tall; a control that
  is not (a link in a row, a small icon, a checkbox) keeps its size and gets
  a hit area around it. See "Touch".
- **Safe action wrapping.** Toolbars and button clusters wrap cleanly; primary
  actions stay easy to reach without floating action buttons.

### The 4px spacing scale

All margins, padding, and gaps must come from `--dk-space-*` (4px grid) or the
semantic spacing roles. Never invent ad-hoc values like `6px`, `10px`, `14px`,
or `18px`.

| Token | Value | Typical use |
|---|---|---|
| `--dk-space-1` | 4px | Tight inline icon-to-label gap, compact track padding |
| `--dk-space-2` | 8px | Vertical cell padding, tight stack, chip gaps |
| `--dk-space-3` | 12px | `--dk-gap-control`: gap between adjacent controls, horizontal cell padding |
| `--dk-space-4` | 16px | `--dk-gap-block`, `--dk-pad-panel`: card padding, space above/below blocks |
| `--dk-space-5` | 20px | Generous card padding or form section breathing room |
| `--dk-space-6` | 24px | `--dk-gap-section`: space between page sections, page gutter |
| `--dk-space-7` | 32px | Major vertical separation (auth/empty-state hero breathing room) |
| `--dk-space-8` | 40px | Outer page top/bottom breathing room on standalone pages |

**Proximity rule:** inner gaps must be smaller than outer gaps. If items inside a
card are separated by `space-4` (16px), cards themselves must be separated by at
least `space-5` or `space-6` (20–24px) so the eye reads groups effortlessly.

- Page content maxes out at `--dk-size-content-max` and centers; dense
  operational screens may use the full width when the data needs it. "The
  data needs it" means a table or board with many columns. Prose, a facts
  list (`.dk-dl`) and a one-record view never do: they stop at
  `--dk-size-measure`, however wide the window is.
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

One tab bar per screen. A view opened from a tabbed surface (a record, an
editor) replaces that surface's heading and tabs and carries its own way
back; it does not put a second tab bar under the first.

### Dialogs

`<dialog class="dk-dialog">` with `.dk-dialog__head`, `.dk-dialog__body`,
`.dk-dialog__foot`. The default width is 560px; a wider dialog sets
`--dk-dialog-width` rather than `width`, so the phone sheet still wins. The body scrolls; head and foot stay. The foot puts the
primary at the end with Cancel before it; a destructive action goes first
and is pushed to the start (`margin-right: auto`). At ≤820px a dialog is a
full-screen sheet with the foot pinned to the bottom. That foot is for a
form or a confirmation. A dialog that shows a record follows
[Record detail](record-detail.md): its actions sit in the record head, and
a destructive one sits in the More menu.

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
and `.dk-textarea` grow to `--dk-size-touch` (44), and what is typed in them
is `--dk-text-lg` (16px), because iOS zooms the page when a focused field is
set smaller. Checkboxes keep their 16px look; wrap them in `label.dk-check`
so the label is the 44px target.

**The target is 44px. The shape is whatever the design made it.** "44px
touch targets" applied as "make every interactive element 44px tall" is how
a phone screen breaks: a `Deal` link in a table row becomes a tall bordered
box, the row it sits in grows to twice the height of its neighbours, and a
one-line title floats in a band of empty space. Decide per control:

| The control is | On touch |
| --- | --- |
| a box already: button, input, select, tab, nav row, disclosure row | 44px tall (the kit does it) |
| the row itself (a list row that opens its record) | the row is at least 44px through its padding; the text in it keeps its line |
| a link or a mark inside a row or a sentence, a small icon button, a bare checkbox | its own size, plus the hit area: `.dk-hit` on the control, or `.dk-hit-links` on the region for every classless link in it (a link with a class is a designed control and takes `.dk-hit` itself when it is small) |

The hit area is a centred, invisible `::after` of at least 44×44px. It adds
no height to the line and no border to the link. Two rules keep it honest:

- **It never covers another target's shape.** Two targets stacked in one
  row (a card name above a task title) cannot both be 44px tall. Give the
  row its 44px, let the wide one be a line, and shift the small one's area
  off its neighbour with `--dk-hit-x` / `--dk-hit-y`.
- **Rows of targets are 44px apart.** A list of links gets its 44px from the
  row's padding, so neighbouring areas meet instead of overlapping.

Do:

```html
<tr>
  <td>Northwind Labs <a class="dk-hit" href="/deals/7">Deal</a></td>
  <td class="dk-mono">€2,400</td>
</tr>
<main class="dk-hit-links">…every classless link in main gets the area…</main>
```

```css
/* The row is the unit. */
.task-row { padding-block: var(--dk-space-3); }      /* 20px line + 24 = 44 */
.task-row__title { min-height: 0; }                   /* the button stays a line */
```

Don't:

```css
/* Turns every row link into a 44px block and every row into a tall one. */
main a { min-height: var(--dk-size-touch); }
main a { padding-block: var(--dk-space-4); }
main button { min-height: var(--dk-size-touch); }     /* also hits the title button of a row */
```

**Hover is for pointers that hover.** After a tap a touch screen keeps
`:hover` on the element until the next tap elsewhere, so a tapped row or
button would stay filled. Every hover style in the kit sits inside
`@media (hover: hover)`; write app hover rules the same way.

A blanket floor for real boxes is fine, as long as a surface can opt a
designed row control out of it with an ordinary selector: write it with
`:where()` so it carries no specificity of its own.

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

### Concise copy and slop leaks

Review the default screen one heading, metric, badge, table column, and message
at a time. Ask what the reader would do differently if the element disappeared.
Use the answer to decide where the information belongs.

| Information | Place it here |
| --- | --- |
| A period, unit, or caveat the reader needs to interpret a number | The label, amount, or one nearby line |
| A problem the reader can fix now | A short warning with its recovery action |
| A filing date, reconciliation, or import history that helps answer a real follow-up question | A named disclosure or the relevant destination |
| Implementation rationale, formulas, and debug notes used by maintainers | Source comments or developer docs |
| Repetition or commentary with no reader or maintainer use | Omit it |

A spending screen can show `Some accounts are incomplete · View coverage`.
The Coverage page can show each account's date range. Judge import completeness against the elapsed portion of the period. An unposted count belongs with the transaction workflow
when the reader can act on it.

Keep sensitive or access-controlled diagnostics out of HTML comments and
hidden markup. Source comments belong in the repository. Review the rendered
default, filtered, empty, and incomplete states at desktop and mobile widths.
A static linter can catch wording patterns. The rendered review catches
commentary assembled from data at runtime.

Visible copy is the label, the value, and at most one comparison. Useful
supporting context collapses into `<details class="dk-details">`.

- **Metric cards:** label (required) plus value plus at most one
  `.dk-stat__meta` comparison or trend. No description paragraph inside a
  `.dk-stat`.
- **Clear month, period, and unit labels:** state the month, period, and unit
  directly in the heading, label, column header, or `.dk-stat__meta` (for
  example, `Total spending (Mar 2026)`, `USD, posted`, `-6% vs Feb 2026`).
  Never make the user infer which month or currency a number covers.
- **No gratuitous comments or Semantics sections:** never add a visible
  "Semantics", "Methodology", or "Calculation definitions" section that repeats
  what the UI or table already shows, or narrates internal calculation
  formulas (such as SQL filters, rounding, or aggregation steps). Avoid
  gratuitous code comments that merely restate obvious UI markup or labels.
- **Accessible details only where useful:** use `<details class="dk-details">`
  only when genuinely useful supporting context cannot fit in a label or
  `.dk-stat__meta` (for example, excluded internal transfers or data cutoff), so
  the numbers stay scannable while remaining available to screen readers and
  search. If a metric or table is already clear from its label, period, and
  unit, omit `<details>` altogether.
- **Warnings:** a `.dk-callout--warning` or `--danger` appears only for an
  actionable state and carries its fix (a button or link). Diagnostics such
  as partial ranges, unposted counts, or account windows stay out of the
  warning: use muted text, a useful `dk-details` block, or a link to the
  coverage page.

Review financial summaries and other fact-heavy pages in reading order:

1. **Lead with one figure for the page's main question.** Let the records
   below it explain the figure. Add calculation details only when they help
   verify something the records cannot show.
2. **Choose the date that describes the fact.** Use the observation date
   for a balance, the booking date for a booked payment, and a labelled date
   for any estimate that depends on one. Attach a meaningful uncertainty to
   the value it qualifies. Use a timing or status label when the source
   establishes it.
3. **Keep the label and amount in the same visual range.** Constrain simple
   two-column registers to a readable measure. Use neutral row separators,
   a single outer boundary where a group needs it, and regular-weight
   repeated labels and links.
4. **Combine money only on a common basis.** Sum native amounts in the same
   currency, or use recorded exchange rates. Show native amounts separately
   when a conversion is unavailable. Link to original values when they
   matter to verification.
5. **Put the next link after the content.** Use one clearly labelled link to
   the details or underlying records, in the left-aligned section footer.

Do (PF Spending example):

```html
<div class="dk-stat-strip" aria-label="PF Spending, March 2026">
  <div class="dk-stat">
    <span class="dk-stat__label">Total spending (Mar 2026)</span>
    <span class="dk-stat__value">$2,480</span>
    <span class="dk-stat__meta">-6% vs Feb 2026</span>
  </div>
  <div class="dk-stat">
    <span class="dk-stat__label">Recurring bills</span>
    <span class="dk-stat__value">$1,120</span>
    <span class="dk-stat__meta">45% of Mar 2026 total</span>
  </div>
  <div class="dk-stat">
    <span class="dk-stat__label">Discretionary</span>
    <span class="dk-stat__value">$1,360</span>
    <span class="dk-stat__meta">USD, posted</span>
  </div>
</div>
<details class="dk-details">
  <summary>Included transactions</summary>
  <div class="dk-details__body">
    <p>Posted card and bank debits in USD. Internal transfers and pending holds excluded.</p>
  </div>
</details>
<div class="dk-callout dk-callout--warning">
  <div class="dk-callout__body">
    <span class="dk-callout__title">Import stale (4 days).</span>
    <span>Upload the March CSV to include recent card charges.</span>
  </div>
  <div class="dk-callout__actions"><button class="dk-button dk-button--secondary dk-button--sm" type="button">Upload CSV</button></div>
</div>
```

Don't: a paragraph under every stat restating its label, a visible "Semantics"
list repeating table columns and internal calculation definitions, a `<details>`
block on a self-explanatory metric, or a warning whose body lists diagnostic
ranges with no fix.

## Record detail

A view of one record (a deal, a card, a task, a transaction) follows
[Record detail](record-detail.md) and is built with `dist/record.js`. The
short form:

- **Order:** the way back, the name, one state badge with up to three plain
  facts, the actions, the next step (`.dk-next`), the facts (`.dk-dl`), the
  sections, then closed disclosures (`.dk-disclosure`) and history.
- **Container:** a page for a destination, a dialog for a record opened
  from a list and closed again, a split pane for moving through many. One
  container per kind of record. The record owns its canvas: no parent
  heading or tab bar above it, no boxed inner scroller.
- **Actions:** one filled primary, at most two secondary, the rest in the
  More menu. Destructive actions are menu items in danger text, last, and
  they confirm.
- **Once:** the next step, every fact, every count and every control
  appears in one place.
- **Named links:** never a URL or route path as a label.
- **Width:** the reading column stops at `--dk-size-measure`; with
  `.dk-record--aside` the facts take a `--dk-size-split-list` column when
  the record is at least 1040px wide.

## Typography

Dakit uses **at most 4 type sizes** and **2 font weights** (`--dk-weight-regular`
400 and `--dk-weight-bold` 700):

| Token | Value | Use |
|---|---|---|
| `text-xl` | 22px | page titles (`h1`, `.dk-page-header__title`), hero stat values, device code input |
| `text-lg` | 16px | section, card, collection, and dialog headings (`h2`), mobile inputs |
| `text-body` | 14px | body copy, inputs, buttons, tables, nav, menus, small headings |
| `text-sm` | 12px | labels, table headers, badges, chips, counts, metadata, captions |

- Use regular weight (400) as the default for headings, labels, tables,
  navigation, summaries, and metrics. Let size, spacing, and text color
  establish hierarchy. Identify current controls with the selection fill
  and accent text. Use bold for deliberate emphasis in the content, such
  as a short phrase that needs to stand out within a paragraph.
- Never resize below `text-sm` (12px); if it doesn't fit, the layout is doing
  too much. Never style with color alone — pair muted/faint text with weight
  or size so it still reads in grayscale.
- **No em dashes in UI copy.** Use a colon, comma, parenthesis, or separate
  sentence in titles, labels, callouts, empty states, and status messages.
  Run `node scripts/check-slop.mjs <paths...>` in CI to catch em dashes and
  removed tokens (`--dk-text-xs`, `--dk-text-md`, `--dk-text-page`,
  `--dk-weight-medium`, `--dk-weight-semibold`).
- **Explicitly NOT adopted from generic anti-slop lists:** we keep Inter + IBM
  Plex Mono (data-as-mono separates values from prose, Principle 3) and we keep
  semantic status colors (green/amber/red/blue report state, Principle 2,
  rather than capping the palette at 2 colors).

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

## Buttons

- One primary (`--primary`) action per view. Everything else is
  `--secondary`. Sizes: `--sm` in toolbars and tables, default in forms,
  `--lg` for page-level actions.
- A destructive action is never a neighbour of the primary. On a record it
  is a `.dk-menu__item--danger` in the More menu ([Record detail](record-detail.md));
  in a form dialog it is a `--danger` button pushed to the start of the
  foot; on a row it is behind the row's menu or a confirmation. The button
  that confirms a destructive step is `--danger`, never `--primary`.
- Two controls that set the same thing are a bug. Keep the one in the
  place the reader looks first and delete the other.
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

**Section links belong below the content.** Place detail, read-more, and
related navigation links in a left-aligned footer after the content they
explain. Use the existing table footer for a register or a wrapping row
for other sections. Keep the section heading for orientation and any
direct primary control that operates on the section. Links such as
"Spending details" and "View all runs" always belong in the footer.

1. **The page header is for orientation, not actions.** `.dk-page-header`
   holds the title, the description and, at most, page-scoped view
   switches. Create, refresh and export never sit in its top-right corner.
   A record's detail view keeps the actions on that record (Mark done,
   Edit) in its head, in the slots [Record detail](record-detail.md) names.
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
   a selection bar or in the detail view's More menu, with confirmation.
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

## Pills & dividers

- **Pills only where justified.** `.dk-count` renders as plain tabular mono
  text by default (no pill fill or rounded capsule). `.dk-chip`, `.dk-badge`,
  and `.dk-tag-input__chip` use `--dk-radius-sm` (4px). Reserve
  `--dk-radius-full` for circular geometry where roundness is the affordance:
  `.dk-avatar`, `.dk-dot`, `.dk-spinner`, `.dk-switch`, and overlaid icon
  unread counts (`.dk-icon-button > .dk-count`).
- **A badge is for state.** One per row or record, in the tone the state
  means. A date, a count, an owner or a template name is plain text; a
  control (a select, a toggle) is a control. If a strip holds more than two
  badges, some of them are facts and belong in a `.dk-dl`.
- **Dividers only where justified.** Separate sections, headings, and facts
  lists (`.dk-dl`) with whitespace (`--dk-space-*`, `--dk-gap-*`), not rules.
  Never draw a bottom border under page or section headings. Use 1px neutral
  dividers only where whitespace alone cannot separate distinct zones (table
  rows, dialog header/footer bands, menu groups, or a rare `.dk-divider`
  between unrelated blocks).

## Forms

- Every field: `dk-label` above, then the control. **No default micro text
  under fields:** omit `.dk-hint` whenever the label is self-explanatory; add
  `.dk-hint` only for non-obvious format, syntax, or side-effect constraints.
  Labels are sentence case.
- Several short values edited together go in a `.dk-form-grid` of
  `.dk-field`s: two across, one column when narrow, `.dk-field--wide` for a
  long value. Say what a field still needs once, at the field:
  `.dk-field__flag` in the label for a missing value, `.dk-hint--warning`
  under the control for a value to check. See
  [Record detail](record-detail.md#a-record-that-is-edited).
- Quantities, timings, IDs, and anything copy-pasteable render in
  `dk-mono`/`--dk-font-mono`.
- Read-only values are a facts list (`.dk-dl`), label beside value, within
  the measure. Drop a fact that has no value instead of showing an empty
  cell, and link by name ("Signed Statement of Work"), not by URL.
- Mono is for machine values only (ids, timestamps, durations, expressions,
  tokens). Labels, prose, counts, headings and dialog titles are sans. Only
  400/500 ship for IBM Plex Mono, and the font face maps `weight-bold` (700)
  to the 500 face rather than synthesizing a smeared bold.
- Validate with the status triplets: `danger` for errors, `warning` for
  "proceed with care" — text alongside, color never alone.

## Tables, alignment & density

- **Hierarchy & density:** Show one dominant question or register per view.
  Use `space-4` inside panels and `space-6` between sections; avoid cramming
  multiple competing headers, stat strips, or nested cards onto one screen.
- **Alignment:** Left-align text, labels, and row titles on a clean vertical
  axis. Right-align numbers and mono quantities in tables so decimals and
  units scan vertically. Align icons and inline controls to the center axis of
  their row (`align-items: center`).
- **Tables:** Tables are the default data surface: `text-body` body, `text-sm`
  uppercase `border-default` headers, row hover via `bg-hover`. On phone widths
  (`≤ 820px`), convert dense multi-column tables into labelled rows or wrap in
  a horizontal scroll container so the page never overflows. Mark row labels
  with `<th scope="row">` and column headers with `<th scope="col">`. Row labels
  and their links read at the same weight as other body cells.
- Status in tables is a `dk-badge` or `dk-dot` + text — never color alone,
  never a bare colored cell.

## Empty & error states

- **Empty states (`.dk-empty`):** Every collection, search, and detail pane
  needs an explicit empty state. State clearly why nothing is shown ("No
  schedules yet" or "No matches for 'foo'") and offer one safe next action
  (e.g. "Create the first schedule" or "Clear filters"). Never show a blank
  box or a false `0` summary tile.
- **Error states:** Surface errors inline where the action or fetch failed
  using `--dk-danger-bg` + `--dk-danger-text` (`.dk-callout--danger` or
  inline field validation) with plain, actionable copy and a direct recovery
  control ("Try again"). Never swallow errors silently or dump raw stack traces.

## Motion

Reduced-motion aware (base.css handles the reset). Any transition is
120–260ms; nothing bounces. If motion doesn't communicate state, cut it.

## Dark theme

Design once, verify twice: every screen must be checked in both themes before
shipping. Never fork a component per theme — if the dark rendering is wrong,
the token mapping is wrong; fix the token.

## Check spacing on a rendered form

Use [the form spacing checker](../scripts/check-form-spacing.py) before closing a stacked-form change. It opens the actual page in Chromium at 360, 768 and 1280 pixels with both browser color preferences. It compares each visible field-to-field gap and the final field-to-submit gap with the role's computed length. In particular, it catches inputs that carry `dk-input` styling but sit in a form with no vertical stack.

```sh
uv run --with playwright playwright install chromium
uv run --with playwright python scripts/check-form-spacing.py \
  http://127.0.0.1:8000/settings 'main form'
uv run --with playwright python test/check-form-spacing.py
```

By default, the checker uses direct `.dk-field` children, the form's visible submit button and `--dk-gap-block`. To check a different vertical group, pass selectors with `--fields` and `--actions`, and set the intended role with `--token`. For an authenticated page, pass a local Playwright state file with `--storage-state`. Keep that file out of Git. The checker reads layout and does not submit the form.
