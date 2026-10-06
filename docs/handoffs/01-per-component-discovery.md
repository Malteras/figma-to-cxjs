# Handoff — Pass 1: Per-component discovery (build the catalog component-by-component)

## Goal

Walk the Telco DS components **one at a time**, generate a `components/<name>/`
folder for each, and use that exercise as a **discovery probe** to surface, per
component:

1. **Missing tokens** — DS-bound values with no generated token in our layers.
2. **Implementation vs design gaps** — where the CxJS widget can't faithfully
   reproduce the DS component (and what the delta is).
3. **CxJS bugs / quirks** — anything in CxJS v26.4.0 that misbehaves while building.
4. Whether each DS component is a **widget / subtree / catalog / layout** in practice.

This is deliberately a slower, controlled pass — *not* a full-frame run. The full
frame stress-test is the separate Pass 2 handoff, to be done **after** this.

## Read these first (do NOT re-derive)

- `GLOSSARY.md` — glossary + all 11 resolved decisions (Q1–Q11) from the grilling session.
- `docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md` — the mapping/catalog architecture + rejected alternatives.
- `.claude/figma-to-cxjs-mapping.md` → its **opening workflow section** — mapping table, the mapping kinds, variants→`mod`, catalog protocol, no-rebuild guard, unknowns→report. *(Was `.claude/cxjs/conventions.md` → "Figma Layout → CxJS: Implementation Workflow" when this handoff was written.)*
- `.claude/css-conventions.md` → **"Styling from a Figma Layout Frame"** — binding→token lookup, layout, typography `@utility`, missing-token policy, icon color.
- `docs/figma-to-cxjs-token-migration-issues.md` — the token plumbing history (#5/#11/#12/#15); already-known unresolved items (3 light-color assumptions in 1.2; elevation/50 backdrop-blur 7.4).

## Hard rules (carry forward)

- **Figma is read-only** — only read/inspect MCP tools, never write/publish (see memory `never-modify-figma`).
- **DS file is sealed** — token layers + the mapping table are its substitute. Read DS components only to build/verify the catalog this pass; do not wire new live dependencies on the DS file.
- **No-rebuild guard** — never author a catalog component for something a CxJS widget already covers, *including under another design name* (`Table` = `Grid`). Unknown → stop and report a proposed classification.

## Method (per component)

1. Pick a DS component; inspect it via Figma MCP (`get_metadata` → `get_design_context` / `get_variable_defs` / `get_screenshot`). Telco DS fileKey: `YNlF4oqlgUjnRPRW7AWVZg`.
2. Classify against the seed mapping table (widget / subtree / catalog / layout).
3. If **widget**: confirm the global theme already matches it (it should — issue #15); record any variant→`mod` translations into the mapping table; note any design feature the widget can't express.
4. If **catalog**: author `components/<name>/` per Component Folder Structure (`index.tsx`/`index.scss`/`model.ts`), props mirroring the DS variant set, styled via DS-token lookup.
5. **Log findings** (missing tokens, impl/design deltas, CxJS bugs) — see Output.
6. Verify: `vite build` green + the css/cxjs convention audits.

## Suggested order

Start with the leaf widgets that the seed table already lists confident (`Button`,
`Link`, `Select Field`, `Pagination`, `Section`), then the form widgets (the 18
`cx-*` from #15), then the kind-3 catalog set (`Tag`, `Breadcrumbs`, `Spotlight`,
`Notifications`), then layout shells (`App Layout`, `Aside`). Leave `Nav
Item`/`Group`/`Title` → `Menu`/`MenuItem` for explicit confirmation — **the user
is unsure about this mapping; do not commit it without checking the nav subtree.**

## Output of this pass

- A growing `components/` catalog (only what's actually built).
- Mapping-table updates committed into `.claude/figma-to-cxjs-mapping.md` (new entries, variant→`mod` rows, `Menu` decision once made).
- A findings log — recommend a running file `docs/figma-to-cxjs-component-findings.md` (Symptom → Cause → Resolution/Status, same format as the token-migration doc): missing tokens (and whether mode-independent auto-gen or color/shadow report), impl-vs-design deltas, CxJS bugs.
- Any missing **mode-independent** token: auto-generate per the policy. Any missing **color/shadow** token: try a dark-mode frame first, else report (do NOT fabricate a dark value).

## Suggested skills for the next session

- `superpowers:test-driven-development` is overkill here (no test harness — see token-migration 8.1); rely on the **acceptance bar**: `vite build` green + convention audit + bindings resolved-or-reported.
- Consider `/do-work` per component if you want plan→implement→validate→commit discipline on each catalog entry.
- Use the Figma MCP read tools directly; no skill needed for inspection.

## State at handoff

- Conventions hardened and committed-to-docs; **no component has been generated yet**. `src/index.tsx` is still the demo (Button + TextField + a hand-styled card). This pass produces the first real `components/`.
- Token layers (`src/tailwind.css`, `src/_tokens.scss`) are complete for #5/#15 scope; expect a few stragglers to surface here.
