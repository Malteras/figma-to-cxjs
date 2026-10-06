# Frame → component mapping and lazy catalog

When implementing a Figma layout frame, Claude does **not** translate the
component tree node-for-node. Each DS component instance is classified through an
authoritative **DS-component → CxJS mapping table** (in `.claude/figma-to-cxjs-mapping.md`)
into one of three kinds: **leaf → CxJS widget** (`Button`→`Button`), **subtree →
one widget + config** (`Table`+`Row`+`Cell`+`Header Cell` collapse into a single
`Grid`; the inner instances are scaffolding, not components), or **no widget →
project catalog component** (`Tag`, `Breadcrumbs`, layout shells). Catalog
components are **grown lazily** (first frame that needs one authors
`components/<name>/`; later frames reuse it) and a **no-rebuild guard** forbids
creating a catalog entry for anything a CxJS widget already covers — *including
under a different design name* (the `Table` = `Grid` trap). A DS component not in
the mapping table makes Claude **stop and report a proposed classification** for
confirmation rather than guess.

## Considered options

- **Node-for-node generation** — rejected: design names lie (`Table` is a `Grid`),
  so it would rebuild widgets CxJS already ships and produce a brittle pixel-copy.
- **Exhaustive up-front catalog** (walk the whole DS once) — rejected: builds
  components no frame uses, and fixes APIs without a real usage site. Lazy growth waits for
  a real frame to ask for the component, then reads that frame **and** the DS component
  node behind it. *(The original wording also rejected it for "needing the DS file open",
  on a since-reversed assumption that the DS file was sealed after the tokens were made.
  Opening the DS node is now required on every component — see `GLOSSARY.md` Q2. The
  rejection stands on the first two grounds alone.)*
- **Autonomous on-the-fly classification** — rejected for unknowns: the dangerous
  case (a widget hiding under another name) is exactly where a human confirmation
  is wanted; hence report-and-classify.

## Consequences

- There is deliberately **no `Table`/`Row`/`Cell` component** and no eager catalog;
  a reader seeing `<Grid>` where Figma shows "Table", or the catalog filling in
  over time, should expect this.
- Implementing a frame can **pause** on an unknown DS component pending a
  classification decision — by design, not a defect.
- The mapping table in `.claude/figma-to-cxjs-mapping.md` is load-bearing: it is the single
  guard against rebuilding existing widgets and must be kept authoritative.
