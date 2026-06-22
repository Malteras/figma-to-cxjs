# Figma DS → CxJS Component Mapping

> **Generic methodology for mapping ANY Figma design system into CxJS** — which
> node becomes which widget, how DS variants become CxJS `mod`s, and how to
> add/override a `mod` via the SCSS map layer. Read it before mapping any DS
> component, whatever the DS.
>
> Companion docs: [`cxjs-conventions.md`](cxjs-conventions.md) (how to write the
> resulting CxJS) and [`css-conventions.md`](css-conventions.md) (tokens, widget
> theming, the custom theme chain). This file is the single place for the
> **mapping + mod** rules; it links out for the deep framework/CSS mechanics.

> ⚠️ **Examples are examples, not law.** §1–§5 are the **generic rules** — they
> apply to every DS component you map. Every concrete reference in this file —
> the Telco DS, its file key, `Button`, its mods (`primary`/`danger`/`subtle`/…) —
> is a **worked example** marked _“Example”_, showing *how* to apply a rule.
> **None of it is a hardcoded mapping.** Substitute the DS / component / widget /
> tokens you are actually working on. §7 is a running **log of past mappings** —
> records of the process in action, not a table to copy.

---

## 1. Source of truth: drill to the DS node (HARD RULE)

**Before designing or implementing ANY DS component, drill through the Figma DS
file and inspect the actual component node. The node is the source of truth — not
a doc, not this file's tables, not memory.** (Mirrors the rule in
[`../CLAUDE.md`](../CLAUDE.md).)

- Walk the DS with the **read-only** MCP tools: `get_metadata` (structure) →
  `get_design_context` / `get_variable_defs` / `get_screenshot` on the component
  node. If a top call returns only one page, **keep drilling** (`get_metadata` on
  a node id, then its children) — don't conclude "not there." **Never**
  write/publish to Figma (see memory `never-modify-figma`).
- **Layout URL → resolve every instance back to its DS master node.** When the
  user sends a Figma **layout** URL, the DS is connected to it: its component
  instances are instances of DS masters. For each DS component in the layout, do
  **not** design from the layout instance alone — go to the design system, find
  that component's master node, and inspect it there for the full variant set +
  bound tokens. The layout tells you *which* component and *which* variant is used;
  the DS node is truth for *what the component is*.
- **If a doc/table contradicts the node, the node wins — fix the doc.**

> **Example (this project's current DS).** The DS is the **Telco Design System**,
> file `YNlF4oqlgUjnRPRW7AWVZg` — components **and** tokens live in the same file.
> Its `Button` component set is at node `24:19` → frame `28:5`. (A first attempt
> stopped at the file's "Colors" page and wrongly concluded the component wasn't
> there — the fix was to drill into the node id. For a different DS, substitute its
> file key and node ids.)

---

## 2. Which node becomes what (the four kinds)

Identify the CxJS target through the **mapping table**, never by the node's design
name — design names lie. Full table + rationale in
[`cxjs-conventions.md` → "Figma Layout → CxJS"](cxjs-conventions.md). The kinds:

1. **leaf → widget (1:1)** — the node maps to one CxJS widget; variants become
   `mod`/props (§3). _Example:_ `Button`→`Button`, `Link`→`Link`.
2. **subtree → one widget + config** — a whole DS subtree collapses to one widget.
   _Example:_ `Table`+`Row`+`Cell` → one `Grid` (columns + records).
3. **no widget → catalog component** — a reusable `createFunctionalComponent` in
   `components/<name>/`. _Example:_ `Tag`, `Breadcrumbs`.
4. **layout → custom markup** — `<div>`/flex. _Example:_ `App Layout`, `Aside`.

A DS component **not** in the mapping table is an **Unknown**: stop, propose a
classification with reasoning, and add the table row on user confirmation. Never
guess (it risks rebuilding an existing widget under another name).

---

## 3. Variants → `mod` / props (never CSS overrides)

A DS component has variant **properties** (e.g. a `Mod` axis × a `State` axis). Map
each value to the widget's CxJS **`mod`/prop**, never to `className` overrides on
widget internals. Read the real variant set from the node (§1).

For each DS variant value, exactly one of these is true:

- **A CxJS `mod`/prop already covers it** → use it. _Example:_ `State = Disabled` →
  `disabled`. Reconcile its tokens to the DS if they differ (§5).
- **It overlaps an existing CxJS `mod`** (same concept, maybe a different name) →
  **this is a collision — prompt the user** (§4).
- **No stock CxJS `mod` covers it** → add a new `mod` via the SCSS map-merge (§5).
- **It's an off-variant per-instance tweak** (a raw, unbound value on one layout
  instance, not part of the component's DS variant set) → **stop and report it**;
  do not snap it to a token and do not emulate it with overrides.

---

## 4. Mod collisions — ALWAYS prompt the user (decision rule)

**When a DS variant resembles a `mod` CxJS already ships, do NOT silently decide.
Stop and ask the user which way to go.** Two valid paths, and it's the user's call:

- **(a) Map to / override the existing CxJS mod** — reuse the existing mod name and
  reconcile its tokens to the DS values (via the map-merge, §5). Keeps the CxJS
  vocabulary; fewer mods. Best when the DS variant *is* that concept under another
  name. (Optionally also register the DS-faithful name as an **alias** so both work.)
- **(b) Create a new mod via the SCSS maps** — add a distinctly-named mod (§5) and
  leave the existing one alone. Best when the DS variant is a genuinely different
  style that shouldn't hijack the existing mod's meaning.

Present both with the trade-off and **only proceed after the user picks** (use
`AskUserQuestion`). Do not assume a name match implies an intent match, and do not
assume a near-match should be merged.

> **Worked example (not a rule — Telco `Button`), all decided _with_ the user:**
> - DS `Primary`/`Danger` ↔ cx `mod="primary"`/`"danger"` → **path (a)**, reconciled
>   to the DS tokens (exact name + concept match).
> - DS `Subtle` ↔ cx `mod="hollow"` (both: transparent, fills on hover) → **path
>   (a)** onto `hollow`, **exposed under both names** (`mod="hollow"` and the alias
>   `mod="subtle"`).
> - DS `Link Button` → **path (b)**, a new `mod="link"` (cx's `LinkButton` is a
>   separate widget, not a button mod — no overlap).
>
> The `Subtle` case is the cautionary one: it was first built as a silent new mod
> before the user flagged the `hollow` overlap — exactly the prompt this section
> now requires.

---

## 5. Adding / overriding a `mod` via the SCSS map-merge

The v26 mechanism behind both §4 paths. The widget CSS comes from the
`cx-theme-variables` package, so the app runs its **own** theme chain to inject map
extensions before cx generates the widget CSS. Full detail (and why) in
[`css-conventions.md` → "Theme bootstrap" + "Adding a widget `mod`"](css-conventions.md).

**Where:** one file per widget under `src/theme/maps/` (e.g. `button.scss`,
`grid.scss`), registered in `src/theme/maps/index.scss`; the chain
`src/theme/index.scss` `@use`s `./maps` *after* the package maps and *before*
`cx/src/index`.

**How:** `cx-deep-map-merge` into the widget's mods map (`$cx-<widget>-mods`) or
base state-style map (`$cx-<widget>-state-style-map`). cx compiles each mod key to
`.cxb-<widget>.cxm-<name>`, called as a clean `mod="<name>"`.

```scss
// EXAMPLE TEMPLATE — src/theme/maps/<widget>.scss
// Replace <widget> / <modname> / the tokens with the spec you read from the node.
@use "cx/src/maps" as *;
@use "cx/src/util/scss/deep-merge" as *;

$cx-<widget>-mods: cx-deep-map-merge($cx-<widget>-mods, (
    <modname>: (
        default:  ( background-color: ..., border-color: ...,
                    color: ..., box-shadow: ... ),
        hover:    ( background-color: ..., box-shadow: none ),
        active:   ( background-color: ... ),
        disabled: ( background-color: ..., color: ..., border-color: ... ),
    ),
));
```

**Rules:**

- Values are DS **semantic** custom properties (`var(--color-*)`,
  `var(--cx-theme-*)`), never raw hex/px — so the mod follows light/dark mode.
- Find the map shape + stock state keys (`default`/`hover`/`focus`/`active`/
  `disabled`) in the widget's own cx source, e.g.
  `node_modules/cx/src/widgets/Button.maps.scss`.
- **cx generates `:hover` / `[disabled]` as separate rules from `default`**, so a
  mod's `default` bg/box-shadow bleeds into those states unless re-set. Null them
  explicitly (`box-shadow: none` in `hover`, a full `disabled` block).
- To **alias** one mod under two names (a §4 path-(a) option), point both keys at
  the same shared map variable.
- Mode-dependent values (color/shadow) the DS doesn't supply for the other mode →
  don't fabricate; source the value or report (see token-migration policy).

> **Example (Telco `Button`):** the real implementation of the above — 5 mods, the
> `hollow`/`subtle` alias, exact hover/active tokens, shared disabled — lives in
> `src/theme/maps/button.scss`. Read it as a concrete reference for the template.

---

## 6. The DS frame is a SUBSET — audit & strip the cx default superset (HARD RULE)

**What you read from a DS component node is only the styling the DS *chose to
define*. The CxJS widget you map onto ships a FULL stylesheet — a superset. cx
adds props and states the DS never specified (motion, press affordances, hover
tints, focus rings, resets). Reconciling the DS-defined properties is NOT enough:
you must also audit what cx adds and decide, per prop, whether it stays or is
stripped.** Missing this is invisible in a token audit (every DS value *is*
correct) yet visibly wrong in the running app (e.g. the button dips on press, a
faint border tints on hover — neither is in the DS).

> **⚠️ The MCP is itself a subset of the DS — MOTION is the trap.** The Figma MCP
> read tools (`get_design_context` / `get_metadata` / `get_variable_defs` /
> `get_screenshot`) only return the **static** design. A component's **motion**
> (transition type / easing / duration on hover/press) lives in the **prototype
> layer** as `reactions[].transition` (Figma "Smart Animate · Ease Out · 300ms"),
> which **none of the MCP tools expose.** So "the MCP shows no `transition`" does
> **NOT** mean the DS has no motion — it usually means the DS *does* define motion
> and you can't see it through the MCP. Before treating a `transition` as a cx
> default to strip, **check the prototype**: the Figma **REST API**
> (`GET /v1/files/:key/nodes?ids=…` → each node's `interactions`/`reactions` carry
> `transition: { type, easing, duration }`; needs a `file_content:read` token) or,
> manually, the **Prototype tab** on the component. Reconcile the CSS `transition`
> to that timing — do not null it.

**Procedure (run once per widget you map):**

1. **Dump the widget's full default CSS** — every rule for the base selector and
   each state (`:hover`, `:focus`, `:active`/`.cxs-pressed`, `[disabled]`). Read
   it from the running app's computed styles or the widget's `*.maps.scss` in
   `node_modules/cx/src/widgets/`. **Also pull the DS component's prototype motion**
   (per the ⚠️ above) so you can tell DS-defined motion from a cx default.
2. **Classify every property into three buckets:**
   - **A — Framework plumbing** (`position`, `box-sizing`, `display`,
     `appearance`, `user-select`, `cursor`, `border-style`, `white-space`, derived
     `height`, `font-family: inherit`). The DS has no concept for these; they are
     required and harmless. **Keep.**
   - **B — Accessibility the DS frame omits** (typically `:focus` / focus-visible
     ring). DS spec sheets routinely show no focus state. **Keep — a11y is the one
     exception to strict-strip.** Reconcile its token to a DS focus spec if one
     exists; else leave the cx default and **report** it as un-reconciled.
   - **C — Genuinely-cx-added visual the DS never sanctioned** (`:active { top }`
     press shifts, hover/border `color-mix` tints, default elevations). **This is
     the decision bucket.** NB: `transition`/motion does **not** belong here by
     default — it's usually DS-defined in the prototype (see ⚠️); resolve it
     against the prototype timing, not as a strip.
3. **Decide Bucket C with the user** (it's a policy call, like a mod collision —
   don't decide silently). Two stances:
   - **Strict strip — DS only:** null every Bucket-C prop so the widget renders
     *exactly* the DS spec (no press shift, no tint). The default for a DS-faithful
     sandbox. (Motion is still reconciled to the prototype, not stripped.)
   - **Keep framework polish:** retain cx's deliberate affordances (press shift),
     stripping only clearly-wrong visible leaks. Use when the team wants cx's feel.
4. **Apply via the same map-merge as §5** — set the prop in the relevant state key
   of `$cx-<widget>-state-style-map`: null a cx leak (`top: 0` in `active`,
   `border-color: transparent` in `hover`) **or** reconcile motion to the DS
   prototype (`transition: all var(--duration-base) var(--easing-standard)` in
   `default`). Never a `className` override. Verify in the **compiled** CSS.

> **Worked example (Telco `Button`, strict-strip chosen with the user):** cx's
> default Button had two genuine cx-added leaks absent from DS node `28:5` —
> `:active { top: 1px }` (DS active is a bg change, no shift) and `:hover {
> border-color: color-mix(…) }` (DS neutral hover border is transparent) — both
> **nulled** (`top: 0` / `border-color: transparent`). `transition` was the trap:
> the MCP showed none, so it was first wrongly nulled — but the DS **prototype**
> defines **Smart Animate · Ease Out · 300ms** on idle→hover (confirmed via the
> REST API), so it was **restored** to that timing
> (`transition: all var(--duration-base) var(--easing-standard)`, tokenized in
> `tailwind.css`). The `:focus` ring (Bucket B) was **kept** for accessibility and
> flagged — the DS prototype has no focus state (a designer comment on the file
> even asks "focus state is missing?"). See the §7 findings entry.

---

## 7. Findings log (per component, as mapped)

Running record of what specific DS nodes actually said and what it changed —
**records of applying §1–§5, not rules to copy.** Append a dated-ish entry per
component (Symptom → Cause → Resolution).

### Example entry — Telco `Button` (`24:19` → `28:5`)

- **Docs listed `Hollow`/`Outline` mods that don't exist.** The real DS `Mod` set
  is **Neutral · Primary · Subtle · Danger · Link Button**. A first pass built an
  `outline` mod from the bad table; it was removed once the node was read. → *Node
  is truth; tables get fixed to match.*
- **Mapping:** Neutral → default (no mod); Primary → `mod="primary"`; Danger →
  `mod="danger"`; Subtle → cx stock `hollow` reconciled to the DS, aliased as
  `mod="subtle"` (both names work); Link Button → `mod="link"` (new).
- **`Subtle` overlapped the stock `hollow` mod** — first built as a standalone mod
  without prompting → user flagged it → resolved via §4 path (a) + alias.
- **Primary/Danger text was wrong.** The global bridge set their text to
  `global/text` (dark); the DS Button uses `global/text-inverse` (white). Fixed in
  the button map (localized to the button, not the global bridge).
- **Hover/active reconciled to exact DS tokens** (cx shipped `color-mix()`
  approximations; the DS gives precise `*/background-hover|active` tokens).
- **Disabled is uniform across all mods** (`strong/background-alt` + `global/text-
  subtle`) — set on the base state map and re-asserted per mod (cx's disabled rule
  would otherwise inherit the mod's default bg).
- **Adjacent component sets exist** and are distinct future entries, not Button
  mods: `Floating Button`, `Inner Button` (under the same `24:19` "Buttons" page).

#### Reconciliation pass — app vs DS side-by-side (the visible diffs)

A later pass compared the rendered app Button against the DS frame `28:5` and
classified every visible difference (re-pulled `get_design_context` on `28:5`):

- **Neutral *idle* was the only real token fault.** The DS Neutral idle has **no
  solid border** — its resting look is the `cx/button/box-shadow` composite (DROP
  `elevation/30` + INNER `elevation/highlight`), which is exactly our `--shadow-30`
  token. The #15 layer had left idle with a solid `global-border` and no shadow.
  → **Fix:** `default: ( box-shadow: var(--shadow-30), border-color: transparent )`
  merged into `$cx-button-state-style-map` (border kept 1px-wide for unchanged box
  size; mods set their own idle box-shadow/border, so only Neutral is touched).
  Verified in compiled CSS (`.cxb-button{box-shadow:var(--shadow-30);border-color:#0000}`).
- **Everything else was already faithful:** all mod colors, hover/active bgs, the
  uniform disabled, hover box-shadow (`--shadow-40` = `elevation/40` + highlight),
  and all metrics (radius 8 / border 1 / padding 8 / font 13·500 / line-height 16).
- **The leading alert-triangle icon is a DS *placeholder glyph*, not part of the
  Button's identity** (`showIcon`/`showText` are toggles; `icon` defaults to a
  placeholder). The app correctly renders text-only; a single `icon="search"` demo
  was added to prove the slot (bundled cx glyph, `currentColor` — Q10). See the new
  **Placeholder content** principle in `CONTEXT.md`.
- **State columns & mod order in the Figma frame are a spec-sheet layout, not the
  component.** The showcase demos idle + disabled and was reordered to the DS mod
  order (Neutral · Subtle · Primary · Danger · Link); Hover/Active are token-verified,
  not faked statically.
- **cx default superset audited (§6, strict-strip chosen with the user).** Two
  genuine cx-added leaks absent from node `28:5` were **nulled**: `:active { top:
  1px }` (press dip → `top: 0`) and `:hover { border-color: color-mix(…hover-state-
  mix…) }` (faint tint on the transparent neutral border → `border-color:
  transparent`). Verified in compiled CSS (`.cxb-button:active{…top:0}`,
  `:hover{…border-color:#0000}`).
- **`transition` — first wrongly stripped, then corrected.** It was initially
  nulled (`transition: none`) on the reasoning "the DS frame is static." **Wrong:**
  the MCP only shows the static design; the DS **prototype** defines the motion. A
  REST API read (`reactions[].transition`) showed **Smart Animate · Ease Out ·
  300ms** on idle→hover for Neutral/Primary/Subtle/Link (Danger had none set →
  normalized to 300ms as prototype WIP). So `transition` was **restored** to
  `all var(--duration-base) var(--easing-standard)` (300ms ease-out, tokenized in
  `tailwind.css`/`_tokens.scss`). Verified: `.cxb-button{transition:all var(--duration-base) var(--easing-standard)}`.
  → *Lesson: never infer "no motion" from MCP silence; check the prototype (§6 ⚠️).*
- **Bucket-B `:focus` ring kept (a11y).** The DS prototype defines **no focus
  state** (only Idle/Hover/Active/Disabled; a designer comment on the file asks
  "focus state is missing?"), so cx's `--cx-theme-focus-box-shadow` stands
  un-reconciled. **Status: OPEN** — reconcile when the DS adds a focus spec, else
  accept the cx focus ring.
