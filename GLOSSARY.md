# Context

The shared language for this project. Terms here are the canonical vocabulary —
use them exactly; flag drift.

## Purpose

A **component sandbox / generator**: Figma layout frames built from the Telco
Design System go in; convention-compliant CxJS (`index.tsx` / `index.scss` /
`model.ts`) comes out. Not a product app — no backend, API, or product routing.

## Glossary

### Design System (DS)
The master Figma file: components + design tokens. Already mirrored into the
repo's three token layers (Tailwind `@theme`, SCSS `$` mirror, CxJS
`cx-theme-variables`). **Read-only** — Claude never writes back to Figma.

### Layout frame
A Figma page/project that is the **input** to the generator. Composed **only of
DS component instances** plus layout, possibly with *slight alterations*.
Distinct from the DS file itself.

### Slight alteration
An instance-level deviation from a DS component's default styling inside a layout
frame (e.g. a designer tweaks padding/colour/size on one instance). The handling
of these is a core open question.

### The three token layers
One DS source feeds three consumers (see `.claude/css-conventions.md`):
- **Tailwind utilities** — `@theme` tokens, used in JSX `className` on own markup.
- **SCSS `$` mirror** — `src/_tokens.scss`, for own-markup `.scss` that can't use a utility.
- **CxJS widget theme** — `cx-theme-variables`, drives CxJS widget internals globally.

### `@theme static` — tree-shaking trap (resolved — Button hover bug)
The DS palette is declared with **`@theme static`** (not plain `@theme`) in
`tailwind.css`. Tailwind v4 tree-shakes any `@theme` token no **scanned utility**
references — but most DS color tokens are consumed only via hand-written
`var(--color-*)` inside the SCSS map-merges (`theme/maps/*.scss`) and cx's compiled
widget CSS, which the content scanner never sees. Without `static`, those "unused"
tokens are dropped from `:root`, the `var()` falls back to its **initial value**
(`background-color` → `transparent`), and states silently break. Real failure:
Primary/Danger lost their hover/active fill (white label on transparent → invisible
outline) because `--color-accent-background-hover/-active` and
`--color-danger-background-hover/-active` were tree-shaken out. `static` force-emits
every token (utilities still generate), inoculating every future component. Cost:
a few unused vars ride along — acceptable for a DS where all tokens must be live.

### Widget-first decomposition (resolved — Q1)
When a layout frame is implemented, every element is mapped to a **real CxJS
widget** wherever a DS element corresponds to one; custom markup is hand-styled
**only** for layout and for DS elements with no widget equivalent. Goal: the
programmer does *minimal* styling work — the global theme does most of it.

### ~~DS-referenced-once principle (resolved — Q2)~~ — REVERSED in practice
**Superseded. Do not follow this.** Q2 originally said the DS Figma file gets opened only
while the tokens are being made, and is **sealed** after that — the tokens plus the mapping
table standing in for it, and nobody ever opening the DS file again.

That is not how the project works. **Open the DS component node every time, before
designing or building anything** — `CLAUDE.md` makes it a hard rule, §1 of
`.claude/figma-to-cxjs-mapping.md` spells out how to walk the nodes, and every entry in
the findings log (`.claude/figma-component-findings.md`) was written by reading the real
node. The reason it flipped: the
docs were wrong about actual components more than once (the Button's variant list in the
docs did not match the Button in Figma), so a written substitute for the file cannot be
trusted. The layout frame tells you *which* component and *which* variant; the DS node is
the truth about *what the component is*.

What survives from Q2: DS components are already CxJS-aligned, so the mapping table — not
the node's design name — is what identifies the target widget; and misalignments found
during implementation are *reported* to the user, not quietly patched.

### Layout-frame binding contract (resolved — Q3)
Layout frames keep DS variables **bound** on every styled property. `get_variable_defs`
on a frame returns DS **token names + values** (`space/20: 8`, `cx-button/padding-x: 8`,
`global/text: #050505`, `radius/sm: 10`, …), so styling is a **pure lookup**:
DS token name → our generated token → Tailwind utility / `$` var / `--cx-*`. A
property that arrives as a **raw value with no binding** is the signal of a
deliberate *slight alteration* and is **reported**, not snapped to the nearest token.

### Component naming reality (corrects Q2)
DS **component instances** are named in **design terms** (`Button`, `Table`,
`Tag`, `Link`, `Nav Item`, `Breadcrumbs`, `Select Field`, `App Layout`, `Aside`),
**not** `cx/*`. The `cx-*` prefix lives only on the **token variables**
(`cx-button/*`, `cx-input/*` — the 18 widgets from #15). So CxJS alignment is at
the **token** level, not the component-name level. Identification needs a
documented mapping table, not a literal name match.

### Three mapping kinds (emerging — Q4)
A layout frame's component tree maps to CxJS in three distinct ways:
1. **leaf → widget (1:1)** — `Button`→`Button`, `Link`→`Link`, `Pagination`→`Pagination`,
   `Select Field`→`Select`/`LookupField`. Widget-first; global theme styles it.
2. **subtree → one widget + config** — `Table`+`Table Row`+`Table Cell`+`Table Header Cell`
   collapse into a single CxJS `Grid` (columns array + records binding). The inner
   Row/Cell instances are **structural scaffolding**, NOT generated components.
   (`Nav Item`/`Group`/`Title` → `Menu`/`MenuItem` likely follows this shape.)
3. **no widget → project catalog component** — `Tag`, `Breadcrumbs`, `Spotlight`,
   `Notifications`, and layout shells (`App Layout`, `Aside`) have no CxJS widget;
   they become reusable `createFunctionalComponent`s styled with DS tokens, built
   once and reused.

### Catalog protocol (resolved — Q4)
The project keeps a persistent **component catalog** (`components/<name>/`) for
kind-3 components, **grown lazily**: the first frame needing a `Tag` authors
`components/tag/`; later frames import it. Mandatory **catalog-first check**
before authoring. Sourced from the **frame** (which carries the variable bindings) **and
from the DS component node itself** — the node is where the full variant set and the bound
tokens come from. *(This originally said "sourced from the frame only, so it stays
consistent with the sealed-DS principle"; that principle is reversed — see Q2.)*

**No-rebuild guard (the load-bearing rule).** A DS component may become a catalog
entry **only after** confirming no CxJS widget covers it — *including under a
different name* (the `Table` → `Grid` trap: design names lie). A DS component is
never classified on the fly: it must be looked up in the authoritative
**DS-component → CxJS mapping table**. If a component is **not in the table**,
Claude **stops and reports** rather than guessing — guessing risks rebuilding an
existing widget.

### Mapping-table authoring (resolved — Q5)
The **DS-component → CxJS mapping table** lives in `.claude/figma-to-cxjs-mapping.md` as
the single authority, **seeded** now with high-confidence widget mappings (the 18
`cx-*` widgets from #15 + `Grid`, `Link`, `Menu`/`MenuItem`, `Tab`, `Pagination`,
`Select`/`LookupField`, `List`, `Section`) and **grown by report-and-classify**:
a DS component not in the table makes Claude stop, propose a classification with
reasoning, and add the entry on user confirmation. Classify from the **frame instance**
(structure + bindings) **and the DS component node it is an instance of** — go open that
node. *(This originally ended "never by reopening the sealed DS file"; see Q2 for why that
is reversed.)*

### Variants vs alterations (resolved — Q6)
A frame instance's deviation is one of two kinds, handled oppositely:
- **DS-sanctioned variant** (a Figma component property value) → maps to a CxJS
  `mod`/prop (`Button Type=Danger → mod="danger"`, `State=Disabled → disabled`).
  Each widget's **variant → `mod`/prop** translation is documented in the mapping
  table. Never emulate a variant with `className` overrides on widget internals.
- **Slight alteration** (instance override off the variant set) → surfaces as an
  unbound raw value (Q3) → **reported**, never recreated with custom CSS. A variant
  value with **no `mod` equivalent** is treated as an alteration → reported.

**Catalog component API** follows the same principle: a catalog component's props
are **derived from the DS component's Figma variant set** (`Tag` →
`status: active | in-design | rejected | …`), mirroring the DS contract rather
than being shaped ad hoc per frame.

### Missing-token policy (resolved — Q7)
A frame may bind a DS token absent from our generated layers. Policy splits by
mode-dependence (a frame carries only one mode's value):
- **Mode-independent** (spacing / radius / type / border / font-weight) →
  **auto-generate** into `tailwind.css` + `_tokens.scss` from the frame value,
  following the naming transform. Proceed.
- **Mode-dependent** (color / shadow) → the frame can't supply the dark value, so
  do **not** fabricate it. First try to source the dark value **from the layout
  design itself** (a dark-mode frame, or the same frame re-inspected with the page
  switched to dark). Only if the layout design doesn't supply it → **stop and
  report** as needing a DS reconciliation pass. Never reuse a light value for dark.

### Layout fidelity (resolved — Q8)
Layout comes from Figma **auto-layout** → flex/grid + bound `space/*` tokens
(`get_design_context` flex output, not `get_metadata` coordinates). The metadata's
absolute `x/y/w/h` is used **only** to understand structure — never emitted as
positions or hardcoded widths. Proportional widths → Grid column config / flex-grow,
never `w-[226.5px]`. Absolute positioning only for genuinely-floating DS nodes.

### Typography composites (resolved — Q9)
DS **text styles** are composite bundles (family + size + weight + line-height,
e.g. `text/body/md`). Each maps to **one bundled Tailwind `@utility`** named after
the DS style (`text-body-md`, `text-label-md`, `text-title-sm`, `text-label-xs`),
defined once in `tailwind.css` — mirroring the DS contract, keeping call sites
clean, and localizing change. Atomic utilities (`text-md`, `leading-md`, …) stay
available for one-offs. The text-style set is bounded → seeded now.

### Icons & assets (resolved — Q10)
All icons render through the CxJS **`Icon`** widget (never ad-hoc inline `<svg>`):
reuse CxJS bundled icons (`close`, `search`, `drop-down`/chevron, `check`, `clear`)
first; else **export the DS SVG** from Figma (`download_assets`, read-only), store
in repo, **register once** in a project icon registry **grown lazily with a
registry-first check** (parallel to the component catalog). Icons inherit
`currentColor` so a token text-color utility drives color — never baked per icon.
Logo / raster assets → repo-stored, referenced via `Url.resolve` (the sanctioned
inline-`backgroundImage` exception).

### Placeholder content (resolved — Button reconciliation)
DS component frames render **placeholder content** to fill slots — a stand-in icon
glyph (the Button's alert-triangle), dummy label text, sample rows. This is **not
part of the component's identity**; it is how Figma fills a toggleable slot
(`showIcon`/`showText`). Do **not** reproduce placeholder content as if it were
required. A slot is demonstrated **once** (e.g. one `icon="search"` button via the
CxJS `Icon` widget — Q10), never baked onto every variant to match a screenshot.
Distinguish placeholder content (ignore) from a **DS-sanctioned variant** (map to a
`mod`/prop — Q6). Corollary: a Figma frame's **spec-sheet layout** (a variant ×
state grid) is documentation of the component, not the component — don't recreate
the grid; demo the states the medium can honestly show. The same idea for a **page or
modal** frame — its field values and rows are sample data, and whatever it draws open
starts closed — is a rule in `.claude/figma-to-cxjs-mapping.md` §7 ("Values drawn in a
frame are sample data").

### DS subset / widget superset (resolved — Button reconciliation)
A DS component node defines only a **subset** of a widget's styling — the values
the designer chose to specify. The CxJS widget mapped onto it ships a **superset**:
a full stylesheet with props/states the DS never defined (`:active` press shifts,
hover `color-mix` tints, `:focus` rings, CSS resets). Reconciling the DS-defined
tokens is **necessary but not sufficient** — a token audit passes while the widget
still *behaves* wrong. So mapping a widget includes a **default-superset audit**:
classify every cx default as **plumbing** (keep), **a11y the DS omits** (keep — the
one exception to strict-strip — reconcile or report), or **cx-added visual** (decide
with the user: strict-strip to the DS, or keep framework polish). Strip via the SCSS
map-merge, never a `className` override. _Avoid_: "the tokens match, so it's
faithful" — behavior the DS never sanctioned still leaks.

**Omission ≠ none (the sharp edge of the above).** A property the DS does *not*
show is not "nothing" — cx renders its default for it, and the base `default`
(border, etc.) **leaks into every state/mod you don't override**. You must
reconcile what the DS **omits**, not just what it shows: set each undefined prop to
its **no-op** (`border-color: transparent`, `box-shadow: none`, `top: 0`). The no-op
is the neutral value, never an approximation — a border set to a *semi-transparent
fill color* stacks over the same-color bg and paints a visible 1px ring (the
disabled-Button bug). Enumerate cx's full surface (compiled `.cxb-<widget>*` rules,
incl. `state-mix` and stock mods), verify per state **and per mod**.

### The MCP is a subset too — prototype motion is invisible (resolved — Button)
A second, sharper trap under the above: the Figma **MCP** read tools return only
the **static** design. A component's **motion** (transition type / easing /
duration) lives in the **prototype layer** (`reactions[].transition`, Figma "Smart
Animate · Ease Out · 300ms") and **no MCP tool exposes it.** So MCP silence on
`transition` is *not* evidence the DS lacks motion — usually the DS defines it and
the MCP can't show it. **Read motion from the prototype** — the Figma **REST API**
(`GET /v1/files/:key/nodes` → `reactions[].transition`, `file_content:read` token)
or the **Prototype tab** — and **reconcile** the CSS `transition` to that timing
(tokenized as `--duration-*` / `--easing-*`, mode-independent). _Avoid_: "the MCP
shows no transition, so strip it" — that nulls real DS motion.

### Fidelity acceptance bar (resolved — Q11)
- **Hard gate — token/convention correctness:** build green + conventions audit
  (no raw px/hex, flex+`space/*` layout, widgets use `mod`s not overrides) + every
  frame binding resolved-to-token or reported. Because styling is token-lookup by
  construction and layout is token-driven flex, passing this audit means matching
  the DS **by construction**.
- **Advisory — visual side-by-side:** run the app, compare the rendered route
  against the Figma `get_screenshot` of the same frame by eye (catches wrong-widget
  / missed-section / swapped-column mistakes the audit can't see).
- **Rejected — pixel-diff:** pursuing pixel-equality pushes toward off-grid hacks
  that defeat the token discipline; explicitly not a bar.

### The surface ladder (resolved — App Layout, node `653:2003`)

Four **levels**, nested outermost→innermost. A level is a *depth in the stack*, not
a colour name to pick from taste:

1. **canvas** (`canvas/background`) — the page itself. The App Layout root, and
   whatever has no fill of its own, showing through.
2. **surface** (`surface/background`) — the main content pane.
3. **subtle** (`subtle/background`) — cards / `Section`.
4. **overlay** (`overlay/background`) — floating layers (Window, Dropdown).
   **Translucent** (`#fcfcfd` @ 87.5% light, `#1b1c1d` @ 90% dark) and paired with
   the `elevation/50` 14px backdrop-blur. Never flatten it to an opaque hex — the
   alpha *is* the scrim.

**`strong/background` is NOT a level.** It is the interactive-control fill (buttons,
inputs, rows). In light it happens to equal `subtle` (`#fafafa`); in dark it diverges
completely (`#fcfcfd09`, a translucent tint). Reading light-mode hex equality as
"same level" breaks dark mode.

The **per-component inventory** — which component sits on which level, and which
elevation rung — lives in `.claude/css-conventions.md`. It is the lookup that keeps
the ladder from being re-decided by eye on every new component.

### The elevation ladder (resolved — App Layout)

Elevation, not colour, separates two things at the same level. Proof: the App
Layout's `Main` and `Main Header` are **both** `surface/background` — the header
reads as a header only because it carries `elevation/20`.

`indent/10` (recessed) → `elevation/10` (the `Main` pane; inset highlight **only**,
no drop) → `/20` (`Main Header`) → `/30` (standard Button, `cx/button/box-shadow`)
→ `/40` (`Floating Button`) → `/50` (overlays, + backdrop-blur). Every step stacks
the same `elevation/highlight` inset 1px top edge.

### Aside has no fill (resolved — App Layout)

The DS sidebar is **transparent with no border** — canvas shows through — while the
`Main` pane carries fill + `radius/md` (top corners only) + elevation. The showcase
shell had this **inverted** (aside filled + `border-r`, main bare). Corollary of
"omission ≠ none": a DS frame with no fill is a deliberate level-0 choice, not a
missing value.

## Deliverable of the current phase — DONE

Hardened `.claude/css-conventions.md` and the CxJS rules (now the seven files under
`.claude/cxjs/`, behind `INDEX.md`) into the
**single source of truth** Claude reads before implementing a layout frame, so
that frame-in → styled-CxJS-out is deterministic and DS-faithful. The resolved
decisions (Q1–Q11) are now written into:

- **`.claude/figma-to-cxjs-mapping.md` → the opening "workflow" section** —
  widget-first decomposition, mapping-table identification, the mapping kinds (four,
  in §2) + seed table, variants→`mod` (§3–§5), slight-alteration reporting, catalog
  protocol + no-rebuild guard, unknowns→report, acceptance bar. *(This started life
  in the long CxJS conventions file and was folded into the mapping doc, which held
  the same rules at greater length; that file has since been split up and deleted.)*
- **`.claude/css-conventions.md` → "Styling from a Figma Layout Frame"** —
  binding→token lookup, auto-layout-not-coordinates, typography `@utility` per text
  style, missing-token policy, icon `currentColor`.
- **`docs/adr/0001-frame-to-component-mapping-and-lazy-catalog.md`** — the
  load-bearing architectural decision and its rejected alternatives.

**Next phase (not started):** exercise the pipeline on the real "Resource modeling –
Device" frame (`node-id=1928-3149`) — the first actual frame-in → CxJS-out run,
which will seed the component catalog (`Tag`, `Breadcrumbs`, `App Layout`, …) and
test the conventions against reality.
