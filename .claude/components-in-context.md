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

_None yet — this file was created at the start of the pages phase (2026-08-07)._

---

## Part 2 — Open findings

One row per unresolved thing QA found. **Component** findings also get a GitHub
issue against that component, so the board stays honest; **page** findings are
fixed on the page's own branch and struck through here when they land.

| # | Page | What's wrong | Kind | Where it's tracked |
|---|---|---|---|---|
| — | — | _(empty)_ | — | — |

### How a finding moves through here

1. QA session on a page branch → I log the finding as a row above.
2. **Page bug** (only wrong on this page) → fixed on the same branch before the
   PR, then struck through here.
3. **Component bug** (the component is wrong everywhere, the page just exposed
   it) → a GitHub issue against the component, linked in the last column; the
   row stays until that issue closes.
4. If the fix implies I should have known better → also write it up as a rule in
   Part 1, and **prune the row**. Part 2 is a worklist, not an archive.
