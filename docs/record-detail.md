# Record detail (`.dk-record`)

Binding contract for any view that shows one record: a deal, a person, a
card, a task, an issue, a transaction. Projects tend to grow these one field
at a time, so each ends up with its own header, its own place for Delete and
its own idea of what comes first. This file replaces those versions. Working
demo: `showcase.html#record`.

## 1. What a person opens a record for

In this order, and the layout follows the same order:

1. **What is it?** Its name and what kind of thing it is.
2. **Where does it stand?** One state, and the two or three facts that
   decide what to do with it (an amount, a date).
3. **What is expected of me next?** One step, with the control that does it.
4. **Then** the facts, the related records and the history.

A record screen that makes the reader scroll past metadata to find the next
step, or shows the same step in two places, has the order wrong.

## 2. Anatomy

```
article.dk-record[.dk-record--aside]         reading column; --aside adds the facts column
                                             (--document: rule 37, the record beside its document)
├ header.dk-record__head
│ ├ a.dk-record__back                        the way back, named after where it goes ("Pipeline")
│ └ div.dk-record__bar
│   ├ div.dk-record__identity
│   │ ├ p.dk-record__context                 kind and parent: "Deal · <a>Northwind Labs</a>"
│   │ ├ h1.dk-record__title                  the record's own name
│   │ └ p.dk-record__state                   one .dk-badge + up to three plain facts
│   └ div.dk-record__actions                 one primary, up to two secondary, More menu
├ div.dk-next                                the next step, said once, with its one action
└ div.dk-record__body
  ├ aside.dk-record__aside                   key facts (.dk-dl), each said once
  └ div.dk-record__main
    ├ section.dk-record__section …           what the record contains (lines, people, tasks)
    └ div.dk-disclosures
      └ details.dk-disclosure …              secondary material and history, closed
```

`dist/record.js` builds every part as markup (`dakitRecord.headMarkup`,
`nextMarkup`, `factsMarkup`, `sectionMarkup`, `disclosureMarkup`, `markup`)
or as DOM (`record`, `head`, `next`, `facts`, `section`, `disclosure`) and
runs the More menu. Use the builder: it holds the action rules below, so a
screen cannot drift from them.

In the DOM the aside comes before the main column. That is the phone
reading order (facts, then contents); the wide layout places the columns
with the grid. In a dialog the dialog head carries the title, so the record
head leaves `title` out and starts at the context line.

```js
host.innerHTML = dakitRecord.markup({
  headHtml: dakitRecord.headMarkup({
    back: { label: "Pipeline", href: "/sponsors" },
    contextHtml: 'Deal · <a href="/sponsors/companies/7">Northwind Labs</a>',
    title: "Newsletter slot and two social posts",
    status: { label: "Invoiced", tone: "info" },
    facts: [{ text: "€2,400", data: true }, "One-off"],
    primary: { label: "Edit deal", attributes: "data-edit-deal" },
    more: [{ label: "Delete deal", danger: true, attributes: "data-delete-deal" }],
  }),
  nextHtml: dakitRecord.nextMarkup({
    text: "Send the invoice reminder",
    meta: "Due 24 Dec · Grace",
    action: { label: "Open task", attributes: "data-open-task" },
  }),
  asideHtml: dakitRecord.sectionMarkup({ title: "Details", bodyHtml: dakitRecord.factsMarkup(facts) }),
  mainHtml: sections + '<div class="dk-disclosures">' + disclosures + "</div>",
});
```

## 3. Rules

### Container

1. **Pick the container by how the record is used, then keep it.**

   | Container | When | Example |
   | --- | --- | --- |
   | Page (its own path) | The record is a destination: it has parts of its own, is linked from other areas, or is worked on for minutes | a deal, a company, an issue |
   | Dialog (a parameter on the list's URL) | The record is opened from a list to be checked or finished and closed, and the list behind is the context | a card on a board, a task, a transaction |
   | Split detail pane (`docs/list-detail.md`) | The person moves through many records in a row | a review queue, an inbox |

   One kind of record has one container everywhere it is opened.
2. **A record page owns the canvas.** It is not rendered under another
   surface's heading and tab bar. The way back is the `__back` link, not a
   parent tab bar that stays above the record.
3. **One scroller.** A page scrolls the page; a dialog scrolls its body; a
   pane scrolls its `.dk-split__scroll`. Never an outlined box with its own
   scrollbar inside a page, and never a record cut off by the viewport.
4. **Every record has a URL** that reopens it, in every container.

### Head

5. **The way back is first and names its destination**: "Pipeline", "All
   issues". Not "Back", and not beside the title. A dialog uses its close
   button instead; a pane uses `.dk-split__back`.
6. **The title is the record's own name.** Kind and parent go in
   `__context` above it, with the parent as a link.
7. **State is one badge.** The lifecycle state, in the status tone that
   state means (principle 2). A second badge only for an exception the
   reader must act on (Overdue, Blocked, Do not contact). Everything else
   on the state line is plain text: at most three facts, machine values in
   mono. A state with no status tone (Booked, Skipped) keeps a neutral fill. A row of five chips is a fact list wearing costumes; move it to
   the facts.

### Actions

8. **One filled primary per record**: the action most people take from
   here. If nothing is clearly it, there is no primary; every action is
   secondary.
9. **At most two secondary buttons.** A third goes into the More menu.
10. **Destructive actions never sit in the button row.** Delete, Archive,
    Reject and the like live in the More menu, last, in danger text, and
    confirm before acting. In the confirm dialog the destructive button is
    `--danger`, never `--primary`. The builder moves any `danger: true`
    action into the menu.
11. **One control per capability.** If a toggle button and a checkbox both
    set the same field, delete one. A rarely used toggle is a menu item
    that names what it will do ("Mark sponsored", then "Remove sponsored
    mark").
12. **A select that changes state is an action**, so it leads the action
    row (`controls` / `controlsHtml`), labelled by what it changes. It is
    not a chip among the facts.

### Next step

13. **Said once, directly under the head**, in `.dk-next`: the step, then
    due date and owner in `__meta`, then the one control that performs or
    opens it. Do not repeat it in the head, in an Overview section or in
    the facts.
14. **Nothing due says so** in the same place (`.dk-next--idle`: "No open
    task"), so the slot never moves. Omit the band only for records that
    cannot have a next step.
15. **The next step's control is secondary** when the head has a primary;
    it is the primary when the head has none. Two filled buttons in the
    first screen is one too many.

### Facts

16. **Each fact once.** What the state line shows is not repeated in the
    facts list, and the facts list is not repeated in a section.
17. **Facts are a `.dk-dl`**: label and value side by side, close enough to
    read as a pair. Never a grid of bordered cells stretched across the
    page, and never an empty cell: drop a fact with no value
    (`factsMarkup` does).
18. **Links are named.** Show "Signed Statement of Work", "Audience Q&A
    room", "Sent invitation", not the URL or a route path. A raw URL is
    shown only where the reader has to copy it, and then as a mono value
    with a copy control.
19. **Speak the reader's language.** No field names, enum values, storage
    keys or `key: value` lines dumped from the record. Format dates once,
    the same way, across the record.

### Sections and disclosure

20. **What the record contains comes before what describes it.** A card's
    tasks, a deal's deliverables, an issue's slots sit in `__main` right
    after the next step. Reference material follows.
21. **Secondary material is closed by default** in a `.dk-disclosure`, and
    the closed row says what is inside in `__meta` ("3 links", "Sent 30
    Nov", "Last: reply received 16 Oct"). A reader should be able to decide
    not to open it. History and activity go last.
22. **A disclosure that opens to a single control is that control.** Put
    the control in the menu or the section instead.
23. **Tabs only for large, independent collections**, and at most one tab
    bar on the screen. If the sections fit in one scroll with disclosures,
    use that. Never a record tab bar under a parent surface's tab bar.
24. **Counts once** (principle 4): a progress count in the section heading
    or a bar, not a chip, a percentage and a bar.

### Width

25. **The reading column stops at `--dk-size-measure`.** Facts, prose and
    registers do not stretch edge to edge on a wide screen.
26. **With `.dk-record--aside` the facts take a second column**
    (`--dk-size-split-list`) once the record itself is at least 1040px
    wide; below that they stack above the sections. This is measured on
    the record (a container query), so it holds in a dialog and beside a
    sidebar. A dialog uses the aside only when it is that wide (a card:
    its tasks beside its details); `--dk-record-aside` sets another column
    width from the size scale.
27. **Nothing runs off the right edge**, at any width. Long titles, URLs
    and ids wrap (`overflow-wrap: anywhere`).

### A record that is edited

32. **Editable values are a `.dk-form-grid`** of `.dk-field`s: label above
    the control, two across, one column when a column would get narrower
    than `--dk-form-grid-min`. A long value (a name, a description) takes
    the row with `.dk-field--wide`. Controls keep their default size; the
    form does not stretch past the reading column.
33. **A value shown as an input is not also a head fact.** While the record
    is edited the head keeps what identifies it (name, state, the amount);
    what the form holds is said by the form. Once the record is read-only
    the same values become a `.dk-dl`, never disabled inputs.
34. **What a field still needs is said once, at the field**, in words: a
    `.dk-field__flag` in the label ("needed") for a value that blocks the
    next step, a `.dk-hint--warning` under the control for a value to
    check, with the reason ("Two readings of the PDF disagree"). No summary
    box above the form repeats it, and no code from the server
    (`missing:vatRate`) reaches the screen.
35. **The Next band counts what is left and leads to it**: "3 values still
    needed" with a secondary button that focuses the first one. It does not
    list them, and it does not show a disabled primary. The filled button
    (`Verify and publish`) takes that place when nothing is left.
36. **Rarely edited groups are disclosures**, and a closed row that holds
    a value the record still needs opens.

### A record checked against a document

37. **Values read from a document are checked beside it.** Pass
    `documentHtml` (a frame showing the PDF or scan) to `dakitRecord.markup`:
    the record becomes `.dk-record--document` and the document takes a
    column beside the whole record once the record is at least 1040px
    wide, sticky and one viewport tall, so the values scroll and the page
    they are compared with stays. This is the one framed scroller a record
    page may hold (rule 3): it is the document's own viewer. Where the
    page's scroller has padding of its own, set
    `--dk-record-document-inset` and `--dk-record-document-offset` on the
    record so the column fits the first screen.
38. **Below that width the document is not shown**; the head keeps one
    secondary button that opens it (`Open PDF`). Load the document only
    when its column is displayed.
39. **The document column is not a second record**: no heading, actions or
    facts in it. If it cannot be shown it says so and offers Retry there.

### States

28. **Loading is destination-shaped and happens once.** Show the record's
    skeleton (back link, title bar, next band, a few lines) in the
    container it will occupy; do not chain a surface spinner, then a
    record spinner, then a section spinner. A dialog loads before it opens
    (`docs/dialog-loading.md`).
29. **Not found, no access and failed** each say which record, why, and
    offer the way back or Retry, in the record's place.
30. **A section that failed to load says so** in that section. It does not
    claim to be empty.

### Phone

31. One column in the same order: back, title, state, actions, next step,
    facts, sections. Actions wrap under the title; the More menu stays in
    the row and opens inside the record (`record.js` hangs it from the row's
    start when the row is short). Controls are 44px. A dialog is a full-screen sheet.

## 4. Do and don't

Do:

```
‹ Pipeline
Deal · Northwind Labs
Newsletter slot and two social posts            [Edit deal] [···]
Invoiced  €2,400  One-off

┌ Next ────────────────────────────────────────────────────────┐
│ Send the invoice reminder                        [Open task] │
│ Due 24 Dec · Grace                                           │
└──────────────────────────────────────────────────────────────┘

Deliverables                              Details
  Newsletter slot      24 Aug               Invoice     INV-0042, sent
  Social post          27 Aug               Contract    Signed
› Activity   Last: reply received 16 Oct    Last touch  16 Oct
› Company    Northwind Labs, sponsor
```

Don't:

```
CRM
[Pipeline] [Companies] [People] [More]            a parent tab bar above the record
┌──────────────────────────────────────────────────────────────┐
│ Back to Pipeline   Deal for Northwind Labs                   │  back link beside the title
│                    Newsletter slot …  (Invoiced) (€2,400)    │
│                    Next action: Send the invoice reminder    │  next step, first copy
│ [Open task] [Edit deal] [Delete deal]                        │  Delete beside the others
│ [Overview] [People] [Activity] [Deals] [Finance]             │  second tab bar
│ Next action                                                  │
│ Send the invoice reminder  [Open task]                       │  next step, second copy
│ ┌ Stage: Invoiced ──────────────┬ Value: €2,400 ───────────┐ │  facts repeated, cells
│ ├ Product: One-off ─────────────┼ Invoice: … ──────────────┤ │  stretched across the page
│ ├ Last touch: 16 Oct ───────────┴──────────────────────────┘ │  orphan cell
└─────────────────────────────── (inner scroll, cut off) ──────┘
```

- Don't show a route or URL as a label: `Open Guest Document (/podcast-docs/)`,
  `Audience link: https://…`.
- Don't give five chips, a select and three buttons the same weight in one
  strip. Decide which one is the state and which one is the action.
- Don't put a filled accent button on a secondary section ("Live questions
  preview") while the record's real next step is a grey line.
- Don't open a record under a heading and tabs that belong to another
  surface.

## 5. Review checklist

Open the populated record at 390, 1440 and 1920 and check:

- First screen: back, name, one state, at most one filled button, the next
  step with its control. Nothing else competes.
- Each fact, count and control appears once. Search the screen for the
  state word, the amount and the next step's text.
- No destructive control outside the More menu.
- No raw URL, path, id or field name.
- The contents (tasks, lines) are reachable without scrolling past
  metadata; reference material is closed and named.
- No sideways scroll, no inner scroll box, nothing wider than the measure
  plus the facts column (a document column is the one exception, rule 37).
- An edited record: each gap is marked once at its field, in words; the
  Next band gives the count and reaches the first one; one filled button
  appears when nothing is left.
