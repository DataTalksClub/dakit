# Principles

The philosophy behind dakit. These are the arguments to reach for when a style
question isn't settled by a token.

## 1. Calm surfaces, one accent

Neutral gray surfaces do the work; color is spent in exactly one place — the
accent — plus semantic status. A screen should pass the squint test as
structure, not as confetti: neutral surfaces paired with one signal blue. Accent borders are
strictly forbidden: no colored outlined alert or callout boxes, no status- or
accent-colored perimeters, and no colored left stripes, top bars, rails, or
inset edge shadows. Borders are always neutral, 1px, and even on all sides.
Status is communicated via tinted background fills (`--dk-*-bg`) plus
text/icon/badge (badges are fill-only). The single exception to colored
outlines is the keyboard focus indicator (`outline` with `--dk-focus-ring`
on `:focus-visible`).

## 2. Color is status, not decoration

Blue = interactive/accent. Green, amber, red appear only to report state
(success, warning, danger) — never to make something prettier. If a warning
chip wouldn't be amber when the state isn't a warning, it isn't amber. A
corollary: the fewer colored things on a page, the more the colored ones are
worth.

## 3. Data reads as data

Quantities, timings, IDs, and code render in IBM Plex Mono. Prose renders in
Inter. The typeface alone answers "is this a value or a sentence?"

## 4. No vanity metrics

A working screen shows the work, not a scoreboard about the work. Summary
stat strips, KPI tiles and count bars that restate what the list below
already says ("25 Transactions · 7 Evidence missing · 0 Conversions open",
"0 Total · 0 Upcoming · 0 Drafting") are not allowed: they aren't
actionable, they push the actual work below the fold, and a zero tile is
noise. Instead:

- Show the actionable list itself — a "Needs attention" register where each
  row names the problem and carries its fix.
- Allow at most **one** inline actionable count, in a heading or a button
  that does something with it: "Review 7 open items", "Needs attention · 7".
- Say a count once. A header count, an "N shown" next to the search and a
  tile with the same number is three copies of one fact; keep the one in the
  heading (or none) and drop the rest. A filtered result says "No matches"
  when it's empty, not "0 shown".

Do:

```
August 2026 close                         [Review 7 open items]
Needs attention
  MISSING EVIDENCE  Go Daddy · 21 Aug · €105.70          [Attach evidence]
```

Don't:

```
August 2026 close
┌ Transactions 25 ┬ Evidence missing 7 ┬ EUR conversions 0 ┬ Package — ┐
Review queue · 503 documents      [Search…]  503 shown
```

The exception is a genuine performance or analytics view, where the numbers
*are* the content — e.g. a newsletter campaign's opens, clicks and CTR. There
`.dk-stat-strip` is the one allowed form, and every figure carries a
comparison or a trend in `__meta` ("+1.2 pp vs last 4 issues", "median of
the last 10"). A number with nothing to compare it against isn't a metric;
leave it out.

## 5. Contrast is a build error, not a code review comment

Every text/background pair that can co-occur is declared in
`tokens/contrast.json` and measured at build time in both themes. AA (4.5:1)
is the floor — automated checks catch regressions before a muted gray measuring
3.03:1 ever ships to production.

## 6. Dark is a remap, not a redesign

The dark theme changes the values of the same roles — never the vocabulary,
layout, or component structure. Both themes are first-class; nothing ships in
one only.

## 7. Self-hosted, dependency-free

Fonts ship from the repo (SIL OFL); the system is plain CSS and JSON with no
runtime dependencies. Applications can avoid third-party font/CDN requests, and a
design system that needs a build pipeline to consume is a design system teams
will skip.

## 8. Restraint over UI slop

Visual noise creeps in through small habits that add no information. Dakit
enforces seven restraint rules across the kit and every consuming app:

1. **No em dashes in UI copy.** Use a colon, comma, parenthesis, or a second
   sentence in labels, titles, empty states, callouts, and notifications.
   Enforced in CI by `scripts/check-slop.mjs`.
2. **At most 4 type sizes.** `--dk-text-sm` (12px), `--dk-text-body` (14px),
   `--dk-text-lg` (16px), and `--dk-text-xl` (22px). Intermediate 1px steps
   (`11px`, `13px`) and oversized `32px` page headers add churn without
   hierarchy.
3. **Regular weight by default.** Use the regular token (400) across
   component typography. Give headings and metrics hierarchy with size,
   spacing, and ink. Keep the bold token (700) for deliberate emphasis in
   authored content or a specific semantic highlight.
4. **No default micro text under fields.** A clear label carries the field on
   its own. Add `.dk-hint` only when the user genuinely needs format, syntax,
   or side-effect information that the label cannot hold.
5. **Pills only where justified.** `.dk-count` renders as plain tabular mono
   by default (no pill), and chips/badges use `--dk-radius-sm` (4px). Reserve
   `--dk-radius-full` for circular geometry where roundness is the affordance:
   avatars, status dots, spinners, switches, and overlaid icon unread badges.
6. **Dividers only where justified.** Let spacing (`--dk-space-*`,
   `--dk-gap-*`) separate sections, headings, and facts lists. Draw a 1px
   neutral rule only where whitespace alone cannot separate distinct zones
   (such as table rows, dialog bands, or menu groups).
7. **Concise interface copy, no redundant commentary.** State the label (with
   clear month, period, and unit where applicable), the value, and at most one
   `.dk-stat__meta` comparison. Never add gratuitous comments or visible
   "Semantics" / "Methodology" sections that repeat UI labels or narrate
   internal calculation definitions. Collapse supporting details into
   `<details class="dk-details">` only where useful, and reserve warnings for
   actionable states with a fix. Enforced in CI by `scripts/check-slop.mjs`
   and `skills/design-review/SKILL.md`.

Two common anti-slop rules are **explicitly rejected** in dakit:

- **Banning Inter and IBM Plex Mono** — rejected because Principle 3 ("Data
  reads as data") depends on Inter for prose and IBM Plex Mono for quantities,
  timings, IDs, and code, self-hosted under SIL OFL.
- **Max 2 colors** — rejected because Principle 2 ("Color is status, not
  decoration") requires semantic status colors (success green, warning amber,
  danger red, info blue) with build-verified AA contrast pairs.

Already covered by earlier principles: neutral 1px borders only (Principle 1),
one accent (Principle 1), and motion only for state (`docs/guidelines.md`).

## 9. Prevent slop leaks

A **slop leak** is internal commentary that reaches the default screen without
helping the reader interpret a value, make a decision, or take an action.
Calculation narration, raw source names, raw URLs and route paths used as
labels, `key: value` lines dumped from a record, repeated date ranges, and
boilerplate under a self-explanatory heading are common examples.

Give each visible element a job. Keep the label, value, unit, period, and any
caveat that changes how the value should be used. Put useful supporting evidence
in a named disclosure or on the page where the reader can act on it. Put
maintainer explanations in source comments or developer docs. Omit text that
serves neither audience.

- **Give the main figure a clear lead.** The rows that make it up can explain
  it in place. Keep transaction history with the transactions.
- **Label each fact once where it is used.** Give a balance its observation
  date and a payment its booking date. Show uncertainty when it changes how
  the reader should use the value. Derive a status from evidence.
- **Let a compact register do the work.** Keep two-column labels and amounts
  close enough to scan together, use regular weight for repeated labels and
  links, and use row separators as the primary structure.
- **Use a valid basis for totals.** Combine amounts in the same currency or
  with a documented conversion. Keep original amounts accessible when they
  help the reader verify the total.

See [Concise copy and slop leaks](guidelines.md#concise-copy-and-slop-leaks) for
placement examples and the rendered review check.

## 10. A record reads in the order it is used

A person opens one record to learn what it is, where it stands and what is
expected of them next, and only then to dig into details and history. The
screen keeps that order on a page, in a dialog and in a pane: the way back,
the name, one state, the single next step with its control, the facts, then
sections and history. Three consequences do most of the work:

- **Once.** A fact, a count, the next step and a control each appear in one
  place. A header that says "Next action" above an Overview that says it
  again, or a "Mark sponsored" button beside a "Sponsored" checkbox, makes
  the reader check whether the two differ.
- **One weight is no hierarchy.** Five chips, a select and three buttons in
  one strip give the reader nothing to start from. One state badge, one
  filled button, and the rest quieter or behind a named disclosure.
- **Destructive is out of reach of a slip.** Delete never shares a row with
  Edit; it sits in the More menu and confirms.

[Record detail](record-detail.md) is the binding pattern, with the container
rule (page, dialog or pane), the width rule and the review checklist.

## 11. Tokens carry opinions, docs carry reasons

The JSON says what is allowed; these principles say why. When a request fights
a token, resolve it here first — and if the principle loses, change the
principle deliberately instead of quietly bypassing the token.
