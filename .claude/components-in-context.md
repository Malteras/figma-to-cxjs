# Components in context — building real pages out of the catalog

The catalog proves each DS component **in isolation**. This file is about what
goes wrong when those same components are dropped into a **real page** — a Grid
inside a Section inside the app shell, three of them on one screen, with real
data flowing through.

**Read the rules below before starting any page ticket.** They are things QA
already caught; repeating one of them is a regression, not a discovery.

Scope boundary — this file is NOT:

- `.claude/figma-to-cxjs-mapping.md` — how a DS node becomes a cx widget, and
  the per-component findings from that mapping.
- `.claude/figma-migration-pitfalls.md` — mistakes made while *reading Figma*
  (trusting a token name over the render, etc.).

Those two are about getting one component right. This one is about getting many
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

### R2 — A list page's search / filter / refresh bar belongs to the Table

The bar above a data table — search box, filter button, a free middle area,
refresh, panel toggle — is **part of the Table component**, not of the page and
not of the frame. Pages configure it: Devices switches search and filter on and
leaves the middle empty; Device Templates switches both off and puts its two
buttons ("New Device Template", "Start modeling wizard") into the middle.

So when a page frame looks like it needs a toolbar slot, check whether the table
already owns one. Building a second one above it puts two bars on the page.

_Learned drilling the app frame (#31), 2026-08-07._

### R3 — A page heading block is page content, not frame furniture

The big page heading — title, fold chevron, subtitle, and the row of labelled
readouts under it — sits **inside the frame's socket as page content**, supplied by
whichever page is open. The frame does not reserve space for it.

This is why the frame declares a `ContentPlaceholder` rather than a `pageHeader`
prop: a page that has no heading block puts nothing in, and no gap appears. Copying
a frame that shows an empty band is reproducing an oversight, not a design.

_Learned drilling the app frame (#31), 2026-08-07. See the `ContentPlaceholder`
rule in `.claude/cxjs-conventions.md` for the mechanism._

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

---

## Part 2 — Open findings

One row per unresolved thing QA found. **Component** findings also get a GitHub
issue against that component, so the board stays honest; **page** findings are
fixed on the page's own branch and struck through here when they land.

| # | Page | What's wrong | Kind | Where it's tracked |
|---|---|---|---|---|
| 1 | App frame — sidebar | Four different destinations share one compass icon: Resource modeling, Executions, Service Inventory and Service Orders are all drawn with the same glyph, while Dashboard and Devices get their own. Reads as the Nav Item's default icon nobody swapped, not a choice. Built as drawn (#41). | Design | Ask **Marko Sikirica** — [DM](https://codaxy.slack.com/archives/D1NJF4TS6) |
| 2 | App frame — brand corner | The logo's letters are near-black (`#050505`), so on a dark sidebar the product name all but disappears; only the small coloured mark stays visible. The DS `Logo` is a variant set, so a dark version may already exist — we have no link to it. Shipped light-mode-correct in #41. | Design | Ask **Marko Sikirica** — [DM](https://codaxy.slack.com/archives/D1NJF4TS6) |

### How a finding moves through here

1. QA session on a page branch → I log the finding as a row above.
2. **Page bug** (only wrong on this page) → fixed on the same branch before the
   PR, then struck through here.
3. **Component bug** (the component is wrong everywhere, the page just exposed
   it) → a GitHub issue against the component, linked in the last column; the
   row stays until that issue closes.
4. If the fix implies I should have known better → also write it up as a rule in
   Part 1, and **prune the row**. Part 2 is a worklist, not an archive.
