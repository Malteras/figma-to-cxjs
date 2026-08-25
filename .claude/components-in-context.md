# Components in context — building real pages out of the catalog

The catalog proves each DS component **in isolation**. This file is about what
goes wrong when those same components are dropped into a **real page** — a Grid
inside a Section inside the app shell, three of them on one screen, with real
data flowing through.

**Read the rules below before starting any page ticket.** They are things QA
already caught; repeating one of them is a regression, not a discovery.

> **Coverage note (issue #86):** every entry here — R1 to R6 and every open finding — carries
> a **Caught now by** line: a lint rule, a checker rule, a checklist question, or nothing.
> Nine entries: **one** caught by a lint rule, **eight by nothing at all**, which is the
> highest proportion of the three failure logs. That is not a surprise — these rules are about
> which component owns which piece of a page, and no static check has an opinion on that. The
> eight are collected with the rest of the uncovered set in
> [`docs/agents/resting-on-attention.md`](../docs/agents/resting-on-attention.md).

Scope boundary — this file is NOT:

- `.claude/figma-to-cxjs-mapping.md` — how a DS node becomes a cx widget.
- `.claude/figma-component-findings.md` — the per-component findings from that
  mapping: what each component's real node said, and what was decided.
- `.claude/figma-migration-pitfalls.md` — mistakes made while *reading Figma*
  (trusting a token name over the render, etc.).

Those three are about getting one component right. This one is about getting many
of them right **together**.

---

## Part 1 — Rules (things to do differently, permanently)

Each rule: what to do, why, and the page that taught it. A rule earns its place
here only once it would change what I write next time.

### R1 — The back arrow belongs to Breadcrumbs, not to the frame

A page that can be backed out of shows a round back button to the left of its
trail. That button is **part of the Breadcrumbs component** — Breadcrumbs carries
its own floating button, switched off on top-level pages and on for pages you
arrived at from somewhere else.

Don't add a back button to the application frame, and don't give the frame a
"show back" prop. A page that needs one passes a trail that has one.

_Learned drilling the app frame (#31), 2026-08-07. Devices list and Device
Templates both hide it; the device detail page shows it._

**Caught now by — nothing.** Which component owns a piece of a page is a design decision, and
a frame that grows a back button is not wrong on its own — only wrong next to the Breadcrumbs
that already has one. Rests on attention.

### R2 — A list page's search / filter / refresh bar belongs to the Table

The bar above a data table — search box, filter button, a free middle area,
refresh, panel toggle — is **part of the Table component**, not of the page and
not of the frame. Pages configure it: Devices switches search and filter on and
leaves the middle empty; Device Templates switches both off and puts its two
buttons ("New Device Template", "Start modeling wizard") into the middle.

So when a page frame looks like it needs a toolbar slot, check whether the table
already owns one. Building a second one above it puts two bars on the page.

_Learned drilling the app frame (#31), 2026-08-07._

**Caught now by — nothing.** Same reason as R1. The failure is a second toolbar above the one
the table already owns, which is only visible with both on screen. Rests on attention.

### R3 — A page heading block is page content, not frame furniture

The big page heading — title, fold chevron, subtitle, and the row of labelled
label-and-value pairs under it — sits **inside the frame's socket as page content**, supplied by
whichever page is open. The frame does not reserve space for it.

This is why the frame declares a `ContentPlaceholder` rather than a `pageHeader`
prop: a page that has no heading block puts nothing in, and no gap appears. Copying
a frame that shows an empty band is reproducing an oversight, not a design.

_Learned drilling the app frame (#31), 2026-08-07. See the `ContentPlaceholder`
rule in `.claude/cxjs/api.md` for the mechanism._

**Caught now by — nothing.** Copying a frame that shows an empty band is reproducing an
oversight, and only a person can tell that it is one. Rests on attention.

### R4 — A catalog link proven against `#` has never really been clicked

Every link in the catalog points at `"#"`, because in isolation there is nowhere for
it to go. So the first time a component carries a **real app address**, nobody has
ever seen it navigate — and the default behaviour of a plain `<a href="~/devices">`
is not "go to the devices list", it is a broken link, or (once resolved) a full page
reload that throws away the whole app and rebuilds it.

Before putting a real address into a catalog component, check what its links actually
do on click. The fix is the same each time: keep the resolved path on the anchor so
hover, copy-link and open-in-new-tab still work, and take over only the plain
left-click, pushing the address onto the browser's history instead.

_Learned wiring the device screen's parent crumb (#44), 2026-08-18. Breadcrumbs was
the first component to carry one; assume the next one has the same hole._

**Caught now by — nothing.** A rule could flag an app-shaped address (`~/…`) on a plain
anchor, but `#` is the catalog's legitimate placeholder and Breadcrumbs is still the only
component carrying a real address — so there is nothing for the rule to be tested against yet.
Worth revisiting the next time a component carries one. Rests on attention.

### R5 — A named hole holds ONE thing, and the loser is silent

Tag two separate pieces of a page with the same hole name and they do not appear one
after the other — the second one **replaces** the first, with no error and no warning.
The device screen wanted three bodies (Details, Slots, and a "no such device" line) and
tagging each of them lost two.

A page with several alternative bodies puts **one** tagged piece in the hole and does
the choosing inside it, with a wrapper that renders no element of its own
(`PureContainer`) holding the alternatives.

Worth knowing because it fails the same way a misspelt hole name does: the piece simply
never appears, so the instinct is to go hunting for a typo in a name that is fine.

_Learned building the device screen (#52), 2026-08-19._

**Caught now by — lint rule `local/no-duplicate-put-into`**, reported as checklist 29 (added by
#86). It counts the claims on each hole name in a file — `putInto` and `contentFor` together,
since cx assigns one to the other before rendering — and names any name claimed twice. A
warning, not a failure: three claims in three mutually exclusive branches are correct and
common, which is exactly what `src/components/section/index.tsx` does with `putInto="header"`,
once per layout variant. The rule cannot tell those apart from siblings, so checklist question
29 is where a person says which it is.

### R6 — A catalog prop typed `string` cannot carry live data

A catalog component that types its text as a plain `string` can only ever be given a
literal written into the source. The first page that wants that text to come from a
record — a heading naming the device the address points at, a status chip saying what
the record says — does not compile.

The fix is on the component, not the page: type the prop as a reactive string
(`StringProp`) and make sure the component **passes it to `text=`** rather than dropping
it in as a child. A binding handed in as a child is a config object, and the component
tries to render it as a widget instead of printing it.

So when a component is built for the catalog, ask which of its text props a real page
would want to bind. Every one that names a record is one of them.

_Learned building the device screen (#52), 2026-08-19 — `PanelHeader.title` /
`.subtitle` and `Tag.text` all had to be widened before the first real page could use
them._

**Caught now by — nothing yet, and that is a filed gap: #98.** Both halves of this are visible
in the syntax tree — a text prop typed plain `string`, and a value dropped in as a child
instead of passed to `text=` — so a rule can hold it. What it needs first is a decision about
which prop names count as displayed text, because "which props a real page would want to bind"
is judgment and the rule has to pick a mechanical stand-in for it. That is the ticket. Until it
lands, this rests on attention.

---

## Part 2 — Open findings

One row per unresolved thing QA found. **Component** findings also get a GitHub
issue against that component, so the board stays honest; **page** findings are
fixed on the page's own branch and struck through here when they land.

| # | Page | What's wrong | Kind | Where it's tracked | Caught now by |
|---|---|---|---|---|---|
| 1 | App frame — sidebar | Four different destinations share one compass icon: Resource modeling, Executions, Service Inventory and Service Orders are all drawn with the same glyph, while Dashboard and Devices get their own. Reads as the Nav Item's default icon nobody swapped, not a choice. Built as drawn (#41). | Design | Ask **Marko Sikirica** — [DM](https://codaxy.slack.com/archives/D1NJF4TS6) | **Nothing.** Whether two destinations should share a glyph is intent; a check can count repeats but cannot say one is wrong |
| 2 | App frame — brand corner | The logo's letters are near-black (`#050505`), so on a dark sidebar the product name all but disappears; only the small coloured mark stays visible. The DS `Logo` is a variant set, so a dark version may already exist — we have no link to it. Shipped light-mode-correct in #41. | Design | Ask **Marko Sikirica** — [DM](https://codaxy.slack.com/archives/D1NJF4TS6) | **Nothing.** Waiting on a dark version of the DS `Logo`; a contrast check would need to know which surface the mark sits on in each mode |
| 3 | Device screen — Slots tab | The Slots half of the device screen was never drawn. In `1865:2518` the switch is there and everything below it is blank, so the tab opens onto nothing. Shipped as a marked "not designed yet" note rather than an invention or a blank pane (#52, agreed with the user 2026-08-19). Ask what belongs there. | Design | Ask **Marko Sikirica** — [DM](https://codaxy.slack.com/archives/D1NJF4TS6) | **Nothing.** A tab opening onto a marked "not designed yet" note is the correct state until the design exists |

### How a finding moves through here

1. QA session on a page branch → I log the finding as a row above.
2. **Page bug** (only wrong on this page) → fixed on the same branch before the
   PR, then struck through here.
3. **Component bug** (the component is wrong everywhere, the page just exposed
   it) → a GitHub issue against the component, linked in the last column; the
   row stays until that issue closes.
4. If the fix implies I should have known better → also write it up as a rule in
   Part 1, and **prune the row**. Part 2 is a worklist, not an archive.
5. Either way, give it a **Caught now by** marking (issue #86) — the rule's actual name, the
   checklist number, or nothing. If it is nothing, add it to
   [`docs/agents/resting-on-attention.md`](../docs/agents/resting-on-attention.md); if it turns
   out to be mechanizable, write the rule or file a ticket, rather than leaving a note.
