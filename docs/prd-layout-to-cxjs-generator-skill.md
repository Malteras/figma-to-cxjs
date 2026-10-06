# PRD — Layout-to-CxJS Generator Skill

> **Status:** Draft · **Type:** Product Requirements Document for a future skill
> **Owner:** project maintainer · **Source/backlog:** the work already done in
> this repo since day one (see §4).
>
> This PRD specifies a **skill** (not yet built) that turns a Figma **layout
> frame** into convention-compliant CxJS. It is also the **reference spec** used
> to build that skill later. The detailed run steps live in §6.

---

## 1. Summary

A developer opens this repo in VS Code, runs the skill, and pastes a **Figma
layout URL**. The skill drives the full pipeline this project has been built to
support — inspect the layout, resolve each Design-System (DS) component to its DS
master node, map it to a CxJS widget/component, style it purely from DS tokens,
and emit `index.tsx` / `index.scss` / `model.ts` that pass the convention audit
and a green build. Where a decision is the user's (e.g. a mod collision) or a fact
is missing (e.g. a dark-mode token), the skill **stops and asks/reports** instead
of guessing.

The skill does not invent rules. All the rules already exist in this repo
(conventions docs, mapping doc, token layers, the custom theme chain). The skill's
job is to **execute them in order, deterministically**, and to keep the human in
the loop at the few real decision points.

## 2. Problem / Motivation

Turning a DS-based Figma layout into correct CxJS by hand is slow and easy to get
wrong: it needs the DS inspected node-by-node, design names that *lie* (`Table` is
a CxJS `Grid`) resolved through a mapping table, variants expressed as `mod`s (not
CSS overrides), every value pulled from the right token layer, and a verification
pass. We have already built and hardened all of that machinery (§4). What's
missing is a single **entry point** that runs it end-to-end from one input (a
layout URL) so the process is repeatable and doesn't rely on remembering every
rule each time.

## 3. Goals & Non-Goals

**Goals**

- One-command entry: run skill in VS Code → paste Figma layout URL → get CxJS.
- Deterministic execution of the existing conventions (§4) — no rule invention.
- **DS node is the source of truth**; the skill always drills the real component.
- Human-in-the-loop at genuine decision points (mod collisions, missing dark
  tokens, unknown components) — never silent guessing.
- Output passes the **hard acceptance gate** (§7) by construction.
- Grows the component catalog and token layers correctly as a side effect.

**Non-Goals**

- Not a product app (no backend/API/product routing).
- Not pixel-perfect diffing (explicitly rejected — see CONTEXT Q11).
- Does **not** write to Figma (read-only MCP only).
- Does not re-derive or re-document the conventions — it reads them.
- Building the skill is out of scope for this PRD; this document *specs* it.

## 4. Background — the foundation already built (the backlog)

Everything below is **done**. It is the platform the skill stands on; the skill
orchestrates it rather than rebuilding it. Listed in the order it was built.

| # | Phase (commit theme) | What it delivered |
|---|---|---|
| 1 | `github-2` — convention docs (DRAFT) | `CLAUDE.md` + the CxJS rules (then one file, now `.claude/cxjs/`) + `.claude/css-conventions.md` — the rulebook. |
| 2 | `github-3` — scaffold | Runnable CxJS + Vite + TS + Tailwind v4 app from the cxjs-vite template. |
| 3 | `github-4` — re-validate CxJS | The CxJS rules (then one file, now `.claude/cxjs/`) re-checked rule-by-rule against **CxJS v26.4.0** (TS-first, no `<cx>`, `createFunctionalComponent`, helpers, `getControllerByType`). |
| 4 | `github-11` — Tailwind v4 | `css-conventions.md` aligned to Tailwind v4 (`@theme`, `@utility`, no JS config). |
| 5 | `github-12` — widget theming | `css-conventions.md` aligned to **cx-theme-variables** (v26 runtime `--cx-*` theming). |
| 6 | `github-5` — token layer | DS tokens generated from Figma into 3 layers: Tailwind `@theme` (`src/tailwind.css`), SCSS `$` mirror (`src/_tokens.scss`), and the cx-theme bridge (`src/index.tsx`); light **+ dark** modes; elevation/shadow tokens; theme toggle. |
| 7 | `github-15` — component-token layer | DS "Components" collection (115 `cx-*` vars / 18 widgets) emitted as a static `--cx-*` layer, wired per-widget so vanilla widgets match the DS globally. |
| 8 | workflow definition | The **Figma Layout → CxJS** process itself: `GLOSSARY.md` (glossary + decisions Q1–Q11), `docs/adr/0001`, the opening workflow section of `.claude/figma-to-cxjs-mapping.md`, and "Styling from a Figma Layout Frame" in `.claude/css-conventions.md`. |
| 9 | component-generation proof | First real component built end-to-end: the **component catalog showcase** (`src/showcase/`, tree nav) + **Button**, drilled from the real DS node, plus the **custom theme chain** (`src/theme/`) and **SCSS map-merge** for DS mods CxJS lacks, plus the generic **`.claude/figma-to-cxjs-mapping.md`** and the **drill-to-DS** rules in `CLAUDE.md`. |

**Key already-resolved decisions the skill must honor** (full text in `GLOSSARY.md`
Q1–Q11): widget-first decomposition (Q1); DS sealed except token/reconciliation
passes, conventions docs are its substitute (Q2); layout frames keep tokens
**bound** so styling is a lookup (Q3); three mapping kinds + catalog (Q4); mapping
table is the single authority, grown by report-and-classify (Q5); variants→`mod`
vs slight-alterations→report (Q6); missing-token policy split by mode-dependence
(Q7); layout from auto-layout not coordinates (Q8); typography as one `@utility`
per text style (Q9); icons via the `Icon` widget + lazy registry (Q10); acceptance
bar = audit + visual, not pixel-diff (Q11).

> **Note — one correction the proof surfaced:** the seed mapping table is *not*
> infallible (it listed Button mods `Hollow`/`Outline` that don't exist). The
> binding rule is therefore **the DS node wins over any doc/table** (§6 Step 2).

## 5. Users & Trigger

- **User:** a developer working in this repo (the component sandbox/generator).
- **Trigger:** open the repo in VS Code → invoke the skill (e.g. `/<skill-name>`)
  → the skill asks for, or is given, a **Figma layout URL** (a frame built from DS
  component instances). The Figma DS is connected to that layout via the Figma MCP.
- **Preconditions:** Figma MCP authenticated; repo installed (`npm install`);
  conventions docs present (they are — §4).

## 6. The process — detailed run steps

The heart of the skill. Each step lists **Input → Action → Rules → Output → Stop
conditions**. Steps run in order; later steps assume earlier outputs. The skill
**reads the conventions docs first** and treats them as authoritative.

### Step 0 — Load the rulebook

- **Action:** read `CLAUDE.md`, `.claude/cxjs/INDEX.md` (and the rules it routes you to),
  `.claude/css-conventions.md`, and `.claude/figma-to-cxjs-mapping.md`. These are
  the rules; do not re-derive them.
- **Output:** the rules in working context, including the seed mapping table.

### Step 1 — Take the input & inspect the layout frame

- **Input:** the Figma **layout URL** (extract `fileKey` + `node-id`).
- **Action:** `get_metadata` on the node to get structure (the DS component
  instances + auto-layout), then `get_design_context` for the frame's flow.
- **Rules:** read-only MCP only (never write to Figma). Layout comes from
  **auto-layout** (flex/grid + `space/*`), never from `x/y/w/h` coordinates (Q8).
- **Output:** an inventory of DS component instances + the layout skeleton.
- **Stop if:** the URL has no `node-id`, or the node isn't a layout frame → ask
  the user for a node-specific URL.

### Step 2 — Resolve each instance to its DS master node (source of truth)

- **Input:** each DS component instance from Step 1.
- **Action:** for every instance, **go to the DS and drill the master component
  node** (`get_metadata` → `get_design_context` / `get_variable_defs` /
  `get_screenshot`). Read the **full variant set + bound tokens** there.
- **Rules (HARD):** the **DS node is the source of truth** — not the layout
  instance, not a doc, not the seed table, not memory. If a doc/table contradicts
  the node, the node wins (and the doc gets fixed). Keep drilling past a single
  "Colors" page; don't conclude "not there."
- **Output:** per component, its real variant axes (e.g. `Mod` × `State`) and the
  DS token bound to each styled property.

### Step 3 — Classify each component (mapping kinds)

- **Action:** resolve each component through the **mapping table** to one of the
  four kinds: **leaf→widget**, **subtree→one widget+config**, **no-widget→catalog
  component**, **layout→custom markup**. Identify by the table, never by the design
  name (`Table`→`Grid`).
- **Rules:** **No-rebuild guard** — author a catalog component only after
  confirming no CxJS widget covers it, *including under another name*.
- **Output:** a target per component (widget id, or catalog component name, or
  markup).
- **Stop if:** a component isn't in the mapping table (**Unknown**) → propose a
  classification with reasoning and **ask the user** to confirm before adding the
  table row.

### Step 4 — Map variants → `mod` / props (with the collision prompt)

- **Input:** the real variant set (Step 2) + the target widget (Step 3).
- **Action:** translate each DS variant value to a CxJS `mod`/prop. For each value:
  - covered by an existing `mod`/prop → use it (reconcile tokens if needed);
  - **overlaps an existing CxJS `mod`** (same concept, maybe different name) →
    **STOP and ask the user** (`AskUserQuestion`): map onto / override the existing
    mod (optionally + alias), **or** create a new mod (§ map-merge);
  - no stock `mod` → add a new one via the SCSS map-merge;
  - an off-variant per-instance tweak (raw, unbound value) → **report**, don't
    emulate with CSS.
- **Rules:** never express a variant with `className` overrides on widget
  internals. Adding/overriding a mod uses `cx-deep-map-merge` into the widget map
  under `src/theme/maps/<widget>.scss` (the custom theme chain) — DS **semantic**
  tokens only, and null `box-shadow`/`bg` in `:hover`/`disabled` where they'd bleed.
- **Output:** the `mod`/prop set per component; any new/updated `src/theme/maps/*`.
- **Stop if:** a mod collision is detected → prompt; proceed only after the choice.

### Step 4b — Audit & strip the widget's default-CSS superset

- **Input:** the target widget (Step 3) + its DS node spec (Step 2).
- **Action:** the DS node defines only a **subset** of the widget's styling; the
  CxJS widget ships a **superset**. Dump the widget's full default CSS (base +
  `:hover`/`:focus`/`:active`/`[disabled]`, from computed styles or
  `node_modules/cx/src/widgets/<W>.maps.scss`) **and the DS component's prototype
  motion** (next bullet), then classify every prop:
  **A — plumbing** (`position`/`box-sizing`/`appearance`/`cursor`/… → keep),
  **B — a11y the DS frame omits** (`:focus` ring → keep, reconcile-or-report),
  **C — genuinely-cx-added visual** (`:active{top}` press shift, hover `color-mix`
  border tint → the decision bucket).
- **Rules — MOTION is not a static prop (the MCP-is-a-subset trap):** a widget's
  `transition` (type/easing/duration) is defined in the DS **prototype** as
  `reactions[].transition`, which **no MCP tool exposes**. Never infer "no motion"
  from MCP silence — read the prototype via the **REST API**
  (`GET /v1/files/:key/nodes?ids=…`, `file_content:read` token) or the **Prototype
  tab**, and **reconcile** the CSS `transition` to that timing (e.g. Smart Animate
  Ease-Out 300ms → `transition: all var(--duration-base) var(--easing-standard)`).
- **Rules — OMISSION ≠ none (🛑):** a property the DS doesn't show is not nothing —
  cx renders its default, and the base `default` (border, …) **leaks into every
  state/mod** not overridden. Reconcile what the DS **omits**, not just what it
  shows: set each undefined prop to its **no-op** (`border-color: transparent`,
  `box-shadow: none`, `top: 0`) — never an approximation (a semi-transparent
  fill-colored border **stacks** into a visible ring). Enumerate cx's full surface
  from the compiled `.cxb-<widget>*` rules (incl. `state-mix` and stock mods like
  `secondary`/`hollow`); don't expose stock mods with no DS equivalent.
- **Rules — Bucket C is a policy call — prompt the user** (`AskUserQuestion`):
  *strict-strip (DS only)* vs *keep framework polish*. Apply via the §5/§6
  map-merge (`top: 0`, `border-color: transparent` in the state key), never a
  `className` override. a11y (Bucket B) is the exception to strict-strip; motion is
  reconciled-not-stripped. Verify in the **compiled** CSS, **per state and per mod**.
  Full rule: mapping doc §6.
- **Output:** the stripped/kept disposition per prop; the updated
  `src/theme/maps/<widget>.scss`.
- **Stop if:** Bucket C is non-empty → prompt; proceed only after the choice.

### Step 4c — Curate the prop surface (Figma property ≠ CxJS prop)

- **Input:** the DS component's full property set (Step 2) + the target (Step 3).
- **Action:** for **catalog/kind-3** components, decide which Figma component
  properties become CxJS props and which are **dropped for a native CxJS idiom**. A
  Figma property serves Figma's authoring model (every layer always renders, one
  master serves many states); not all of it is real consumer API. Drop:
  - **layer-visibility booleans** (`show<Slot>`, e.g. `showIcon`/`showText`) — the
    content prop's *presence* is the signal (`icon={icon}`; undefined = hidden), so
    the `show*` flag is a redundant second control.
  - **identity toggles** — a boolean that flips *what the component is*
    (e.g. `showDropdownButton`: split button ↔ plain button) → model the other
    variant as a **separate component**, not a prop.
  - **internal interaction state** exposed as a Figma `State`/variant (open,
    pressed, expanded) → own it in a `PrivateStore` behind a local accessor (the
    component, not the consumer, owns it).
- **Rules:** keep genuine consumer **content/behaviour** (`text` / `icon` /
  `onClick` / `items`) as real props — the test is *who owns the concept* (Figma
  rendering-mechanics → drop; consumer intent → keep). Dropping a DS-defined
  property is a deviation → **propose it and confirm with the user**
  (`AskUserQuestion`), recording the reasoning in the component's `model.ts` doc.
  Full rule: mapping doc **§7**.
- **Output:** the final prop surface (typically consumer content + behaviour only).
- **Stop if:** a property's category is ambiguous (Figma artifact vs real API) →
  ask before dropping.

### Step 5 — Resolve styling from bound tokens

- **Input:** the bound DS tokens from Step 2.
- **Action:** for each bound value, look up DS token → our generated token →
  Tailwind utility (preferred, on own markup) / `$` var (SCSS) / `--cx-*` (widget
  theme, applied globally — never hand-applied). Typography → the one bundled
  `@utility` per DS text style.
- **Rules (missing-token policy, Q7):** mode-independent (spacing/radius/type/
  border/weight) → **auto-generate** the token into `tailwind.css` + `_tokens.scss`
  and proceed; mode-dependent (color/shadow) → **don't fabricate** a dark value:
  try to source it from a dark-mode frame, else **stop and report**. Icons via the
  `Icon` widget inheriting `currentColor` (Q10).
- **Output:** the className/token assignment per element; any new token entries.

### Step 6 — Generate the CxJS

- **Action:** emit the component per the **Component Folder Structure** —
  kebab-case folder with `index.tsx` / `index.scss` / `model.ts` (catalog/kind-3),
  or a vanilla widget instance (leaf), or a Grid+config (subtree), or flex markup
  (layout). Use `createFunctionalComponent`, typed accessor chains + `$m`, the
  `visible` prop (never `&&`), expression helpers, and the SCSS import chain.
- **Rules:** follow the CxJS rules in `.claude/cxjs/` exactly (no `<cx>`, no suffix
  bindings, `getControllerByType`, etc.). Catalog grows lazily with a
  **catalog-first check**; reuse existing `components/<name>/`.
- **Output:** the generated files, added to the showcase catalog when appropriate.

### Step 7 — Verify (the acceptance gate)

- **Action:** run `vite build` (must be green); run the convention audit (no raw
  px/hex, flex+`space/*` layout, widgets use `mod`s not overrides, no dead CSS);
  confirm **every** frame binding is resolved-to-token **or** reported. Advisory:
  run the app and compare the rendered route to the Figma `get_screenshot` of the
  same frame by eye.
- **Output:** pass/fail + the rendered screenshot(s).
- **Stop if:** the build fails or any binding is unresolved-and-unreported → fix or
  report; do not claim done.

### Step 8 — Report

- **Action:** produce a findings summary: missing tokens (generated vs reported),
  impl-vs-design deltas, mod decisions taken (and which were user-confirmed),
  unknowns surfaced, and any CxJS quirks hit. Append component findings to the
  log in `.claude/figma-to-cxjs-mapping.md` §8.
- **Output:** the report to the user.

## 7. Requirements

**Functional**

- R1 — Accept a Figma layout URL as the single primary input.
- R2 — Always drill the DS master node for each component (Step 2); never style
  from the layout instance alone or from a doc/table without the node.
- R3 — Classify via the mapping table; **stop & report** on unknowns (Step 3).
- R4 — Prompt the user on every **mod collision** before deciding (Step 4).
- R5 — Apply the missing-token policy split by mode-dependence (Step 5); never
  fabricate a dark color/shadow.
- R6 — Emit convention-compliant CxJS (Step 6) and grow catalog/token/theme-map
  layers correctly as side effects.
- R7 — Enforce the hard gate (R-Accept) before claiming completion.
- R8 — Read-only Figma access throughout.

**Acceptance (the hard gate — pass = DS-faithful by construction)**

- A1 — `vite build` green.
- A2 — Convention audit passes (no raw px/hex; layout via flex + `space/*`;
  widgets styled by `mod`/theme, not overrides; no dead CSS; SCSS import chain).
- A3 — Every Figma binding is either resolved to a token or explicitly reported.
- A4 — *(Advisory)* visual side-by-side with the Figma screenshot looks right.

**Non-functional**

- Deterministic and idempotent: re-running on an unchanged frame doesn't rebuild
  what already exists (catalog-first / no-rebuild guard).
- Every silent cap or skip is logged (no quietly-dropped components).

## 8. Open questions / future phases

- **First real frame.** The proof so far is a single component (Button) in a
  showcase. The next real test is a full layout frame — the "Resource modeling –
  Device" frame (`node-id=1928-3149`, see `GLOSSARY.md`) — which will seed catalog
  entries (`Tag`, `Breadcrumbs`, `App Layout`, …) and stress the conventions. See
  `docs/handoffs/02-frame-stress-test.md`.
- **Nav subtree mapping** (`Nav Item`/`Group`/`Title` → `Menu`/`MenuItem`) is
  proposed but unconfirmed — confirm on first use.
- **Skill packaging.** How the skill is invoked (slash command name), and whether
  it runs the steps as one pass or checkpoints between phases for review.
- **Catalog vs showcase boundary.** The showcase (`src/showcase/`) is the human
  gallery; `components/<name>/` is the reusable catalog. The skill writes to both —
  confirm the exact division as more components land.

## 9. References (in-repo)

- `CLAUDE.md` — top-level rules incl. **Drill Through the DS** (source of truth).
- `.claude/figma-to-cxjs-mapping.md` — generic DS→CxJS mapping method, mod-collision
  prompt rule, SCSS map-merge mechanism, DS-subset / cx-default-superset audit (§6),
  Figma-property ≠ CxJS-prop curation (§7), findings log (§8).
- `.claude/cxjs/INDEX.md` — the router into how to write CxJS (the Figma Layout → CxJS workflow moved to `.claude/figma-to-cxjs-mapping.md`).
- `.claude/css-conventions.md` — tokens, widget theming, the custom theme chain.
- `GLOSSARY.md` — glossary + resolved decisions Q1–Q11.
- `docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md` — the load-bearing
  architecture decision.
- `docs/figma-to-cxjs-token-migration-issues.md` — token plumbing history (#5/#11/
  #12/#15) and known unresolved items.
- `docs/handoffs/` — the per-component (01) and frame-stress-test (02) passes.
- `src/theme/` (custom theme chain + `maps/`), `src/showcase/` (catalog gallery).
