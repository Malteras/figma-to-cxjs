# Handoff — Pass 2: Real stress-test (first full frame-in → CxJS-out run)

> **Do this AFTER Pass 1** (per-component discovery — see the other handoff). Pass 1
> builds and de-risks the catalog component-by-component; Pass 2 assembles a whole
> real layout and stress-tests the conventions end-to-end.

## Goal

Run the full pipeline on one real layout frame: **"Resource modeling – Device"**,
Telco DS file `YNlF4oqlgUjnRPRW7AWVZg`, **node-id `1928-3149`**. Produce the
complete CxJS implementation (`index.tsx` / `index.scss` / `model.ts` + any new
catalog components) and use it to find where the conventions break against reality.

This frame is a full admin screen (already inspected during the grilling session):
left nav sidebar, top header (breadcrumbs + notifications + spotlight search), a
data table (15 rows × 6 cols) with status tags / links / row-action buttons,
pagination, and a page-size select. Screenshot + structure were reviewed; it's a
rich, representative test.

## Read these first (do NOT re-derive)

- `GLOSSARY.md` — glossary + the 11 resolved decisions (Q1–Q11).
- `docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md` — mapping/catalog architecture.
- `.claude/figma-to-cxjs-mapping.md` → its **opening workflow section**. *(Was `.claude/cxjs/conventions.md` → "Figma Layout → CxJS: Implementation Workflow" when this handoff was written.)*
- `.claude/css-conventions.md` → **"Styling from a Figma Layout Frame"**.
- Pass-1 outputs: the `components/` catalog + `docs/figma-to-cxjs-component-findings.md` (if created).

## What this frame will exercise (the interesting cases)

- **subtree → Grid:** `Table` + `Table Row` + `Table Cell` + `Table Header Cell`
  must collapse into **one `Grid`** (columns array + records binding). The inner
  Row/Cell instances are scaffolding — **do not** generate components for them.
  This is the headline test of the subtree mapping kind.
- **leaf widgets:** `Button` (multiple variants — teal text-style "New Device
  Template", bordered "Start modeling wizard", icon-only row actions → map each to
  a `mod`), `Pagination`, `Select Field` → `Select`.
- **catalog (kind-3):** `Tag` (status pills: Active / In design / Rejected /
  In study), `Breadcrumbs`, `Spotlight`, `Notifications`, `App Layout` + `Aside`
  shells. Reuse Pass-1 catalog entries via the catalog-first check.
- **nav:** `Nav Item`/`Group`/`Title` → mapping still **unconfirmed** (`Menu`?).
  Resolve it here if Pass 1 didn't.
- **icons:** logo, chevrons, bell, trash, search/`X` → CxJS `Icon` + lazy registry.
- **typography:** `text/body/md`, `text/label/md`, `text/title/sm`, `text/label/xs`
  → bundled `@utility` per text style.

## Hard rules

- Figma read-only; DS file sealed; no-rebuild guard; unknown component → stop and report.
- Layout from **auto-layout** (flex/grid + `space/*` tokens), **never** the absolute `x/y/w/h` coordinates from `get_metadata` (those are for structure only — the cells report off-grid widths like `226.5px`, which must become Grid column config, not `w-[226.5px]`).
- Slight alterations (unbound raw values) → **report**, don't reproduce.

## Acceptance bar (from Q11)

- **Hard gate:** `vite build` green + convention audit (no raw px/hex, flex+`space/*`, widgets use `mod`s not overrides) + every binding resolved-or-reported.
- **Advisory:** run the app, compare the rendered route side-by-side with the Figma `get_screenshot` of `1928-3149` by eye.
- **Rejected:** pixel-diffing.

## The point of the exercise

Capture every place the conventions were **insufficient, ambiguous, or wrong** when
hit by a real frame — that feedback sharpens `.claude/*-conventions.md` and may
spawn new ADRs. Treat convention gaps as findings, not blockers to paper over.

## Suggested skills for the next session

- `/do-work` for the plan→implement→validate→commit loop on the frame.
- Figma MCP read tools for inspection (no skill needed).
- After completion, `superpowers:requesting-code-review` or `/code-review` against the diff to check convention compliance.

## State at handoff

- Conventions written into docs; Pass 1 should have produced the initial `components/` catalog. If Pass 1 was skipped, this run will create catalog components on the fly (slower, more interruptions) — prefer doing Pass 1 first.
