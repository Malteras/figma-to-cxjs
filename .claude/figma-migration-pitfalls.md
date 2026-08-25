# Figma → CxJS Migration Pitfalls

Hard-won mistakes from real DS components. Read this BEFORE mapping a component —
it is the "what actually bit us" companion to `figma-to-cxjs-mapping.md`. Each entry
is a concrete failure, its root cause, and the rule that prevents it.

> **Coverage note (issue #86):** every entry — P1 to P11 and the meta-rule — carries a
> **Caught now by** line: a lint rule, a checker rule, a checklist question, or nothing. Twelve
> entries: **eight** land on a checklist question a person answers, **four on nothing at all**,
> and not one on a lint or checker rule. That is the expected shape and not a gap to be closed
> — reading a rendered node correctly is not something a static check can do, and automating it
> is named as a non-goal in #75. What a checklist question buys is that the question gets asked
> out loud; what "nothing" buys is knowing which failures can happen again. The four are
> collected with the rest of the uncovered set in
> [`docs/agents/resting-on-attention.md`](../docs/agents/resting-on-attention.md).

---

## P1. The token NAME lies — the rendered node is truth (Radio, 2026-06-25)

**What happened.** The DS Radio binds two colors: `cx-radio/checked-color` (#51515c)
and `cx-radio/checked-border-color` (#e4e4e7). I read the names and assumed
`checked-border-color` = "the ring when checked", so I painted the **selected** ring
light (#e4e4e7). The rendered node shows the opposite: the **selected** ring is the
dark #51515c (same as the dot), and #e4e4e7 is the **resting/unselected** ring. The
live component looked wrong — a weak light ring with a tiny dot — versus the DS's bold
dark ring.

**Root cause.** Two compounding errors:
1. I trusted a token's **name** to tell me which element/state it applies to. Token
   names in this DS are descriptive labels, not bindings — `checked-border-color`'s
   *value* (#e4e4e7) is the resting ring; the name is misleading.
2. The set-level screenshot clearly showed a **dark** selected ring, and I dismissed
   it as "rendering blur" to keep my token-name assumption. I overrode pixel evidence
   with a guess.

**Rules.**
- **The rendered node is the source of truth — not the token name, not the token bag.**
  When the render and your reading of a token disagree, the render wins. Go look again,
  zoom in (`get_screenshot` with a higher `maxDimension`), and believe what you see.
- **Tokens give you VALUES, not element/state BINDINGS.** `get_variable_defs` returns
  a flat `name → value` bag with no "this var paints that element in that state". You
  must map value→element yourself by reading the render. A color that appears on the
  selected ring is the selected-ring color regardless of the token's name.
- **Never rationalize away a visible difference.** "It's probably just blur / anti-
  aliasing / zoom" is the exact thought that ships a bug. Compare elements side by side
  (selected ring vs unselected ring) — if they differ, they differ.

**Caught now by — checklist question 27**: was every value read off the rendered node, per
variant, and not off the token's name? This entry is the failure that line exists for.

---

## P2. Drill PER-VARIANT, not just the component set

**Why.** `get_variable_defs` on the component *set* node (e.g. `110:274`) returns the
**union** of every variant's tokens, merged flat. It cannot tell you that the dark
#51515c is on the *Selected* variant and the light #e4e4e7 is on the *Unselected* one
— both just appear in one bag. Calling it on the **individual variant** symbols
(`Value=Selected…` vs `Value=Unselected…`) shows which tokens that one variant
actually carries, which disambiguates element/state mapping. Cross-check each variant's
token list against its screenshot.

**Rule.** For any multi-variant component, after the set-level overview, drill each
variant symbol's `get_variable_defs` / `get_design_context` and reconcile it against
that variant's render. Do not infer per-state colors from the merged set bag alone.

**Caught now by — checklist question 27**, specifically its "per variant" half. Same line as
P1, and the two halves of it are two different mistakes: P1 is reading the name instead of the
render, P2 is reading the set instead of the variant.

---

## P3. Reused values have no dedicated token — bind to the one that exists

**Why.** The DS reuses #51515c (`accent/background`, surfaced as `cx-radio/checked-color`)
for BOTH the dot and the selected ring. There is no `selected-ring-color` token. If you
wait for a "correct-sounding" token you'll never find one and may invent a wrong mapping.

**Rule.** When two elements share a value in the render, bind both to whichever existing
token carries that value (here: `--cx-radio-checked-color` for dot *and* checked
`border-color`). Faithful to the DS = same value, even if the token name only mentions
one of the uses.

**Caught now by — nothing.** Acting on this requires knowing that two elements render the same
colour, which only the render shows, and then deciding that no better-named token is coming.
Rests on attention.

---

## P4. (carried) Size comes from a sibling widget's token; the obvious one is dead

cx v26 derives the Radio box size from `--cx-checkbox-size`, NOT from
`--cx-radio-radio-size` (a dead/unread token). Don't wire the obvious-named token;
verify the rendered `width/height` live. See `issue-15-component-token-layer` memory.

**Caught now by — checklist question 28**: has the live result been diffed against the Figma
render? A token wired to a name nothing reads shows up as a size that did not change, and the
diff is what surfaces it. Nothing can tell in advance which of cx's tokens are dead.

---

## P5. (carried) `vite preview` serves stale `dist`

Use `vite dev` for live verification — `vite preview` can serve a half-rebuilt `dist`
and throw a minified `reading 'data'` error. Verify against the dev server.

**Caught now by — nothing.** A process habit, and `preview` is a legitimate script for what it
is actually for. Rests on attention.

---

## P6. default + hover + focus are always covered — and if Figma omits them, NOTIFY the designer (HARD RULE)

Every interactive DS component (Button, Checkbox, Radio, Switch, Input, Select, …) is
built to **cover `default`, `hover`, and `focus`** — focus especially, for keyboard/a11y.
When the Figma node omits them (the Telco DS often ships only `Default`/`Disabled` —
Checkbox, Radio, Switch all omit hover/focus), apply the sensible a11y default: `focus`
→ the cx theme focus ring (`--cx-theme-focus-box-shadow`), plus a neutral/on-brand
`hover`. **That is already the established, correct approach — keep doing it. Do NOT
rework shipped components over this.**

**The required ADDITION: when hover/focus (or default) is MISSING from the component's
Figma node, also NOTIFY the user about the gap.** Applying the a11y default is right, but
the missing state is a DS gap the designer still needs to close — so it must be surfaced,
not left implicit.

When you notice a missing state:
1. Apply the interactive default as usual (focus ring, neutral hover) — no change to how
   components are built.
2. **VISIBLY notify the user in your response** — call it out, don't bury it: e.g.
   "⚠️ The DS <Component> node defines no hover/focus state — I applied the a11y focus
   ring + a neutral hover, but these aren't specced in the DS."
3. **Route the gap to the UI designer, Marko Sikirica**, with this link:
   **https://codaxy.slack.com/archives/D1NJF4TS6** — so the state gets specced in the DS.

This is a notification/escalation rule, NOT a reason to change already-shipped work:
Checkbox / Radio / Switch already carry the a11y focus ring + hover handling and are fine
as built — they only lacked the *heads-up to the user + designer* that the DS omits those
states.

**Caught now by — checklist question 25**: are default, hover and focus all styled, and if the
node omits one, was the a11y default applied, said out loud in the report, and routed to Marko
Sikirica? The whole of P6 is on that line, escalation included.

---

## P7. The stock `node_modules/cx/dist` CSS is NOT what the project ships

**Why.** The project recompiles cx from source through the theme chain
(cx-theme-variables → app maps → `cx/src/index`), so `node_modules/cx/dist/widgets.css`
is only the STOCK build — the themed output can differ. Concretely: the stock dist has no
`.cxe-radio-input:hover` rule, so "cx ships no radio hover" looked true — but the THEMED
build adds one (`--cx-theme-border-color` tint), which then washed out the selected
radio's dark ring on hover. Auditing the §6 superset from the stock dist alone missed it.

**Rule.** Use the stock dist only for a rough map of selectors. For what actually renders
(and thus what you must reconcile), read the **live computed styles** in the running dev
app — including the interaction pseudo-states (`:hover`, `:focus`, `:active`) by actually
hovering/focusing the element, not just the resting state. Verify every state live.

**Caught now by — nothing.** Nothing reads a hover state for you. The proof is this entry
itself: the stock build has no `.cxe-radio-input:hover` rule and the themed build adds one, so
auditing from the stock files said "cx ships no radio hover" and was wrong. Checklist question
26 asks whether every property the DS omits was pinned to its no-op per state and per mod, but
it cannot tell you that the surface you enumerated was the wrong one. Rests on attention.

---

## P8. Reading DARK-mode token values — the biggest time-sink (2026-07-10)

**What happened.** The token layer (`tailwind.css`) is generated from Figma, but for a
long time **every dark-mode value was unverified** and assumed to come only from a
"Design Tokens" plugin export. The belief was "the Figma MCP reads light only." When the
DS drifted (updated 2026-07-07), the dark column silently rotted. Reconciling it turned
into a multi-step slog: switch a frame to dark, read widgets one at a time, eyeball hex
off swatches from screenshots.

**Root cause — how variable resolution actually works, and the two false beliefs:**
1. **FALSE: "MCP can't read dark."** `get_variable_defs` resolves a variable in the
   **variable mode of the target LEAF layer**. Set a frame's variable mode to Dark in
   Figma → reading a leaf layer inside it returns **dark-resolved** values. (Passing a
   PAGE/CANVAS node id — e.g. `32:179` — errors "nothing selected"; pass a real leaf.)
   See memory `dark-mode-readable-via-mcp`.
2. **FALSE: "you must hit every widget."** `get_variable_defs` returns only the tokens
   **bound on that node**. BUT the DS Colors/Semantic **swatch board frame** (`1267:2345`)
   binds ~every semantic token — one call on it dumps almost the whole collection for
   *that frame's mode*. So one node in dark ≈ the whole dark column.

**The RIGHT tool (do this first next time): the Figma REST Variables API.**
`GET https://api.figma.com/v1/files/YNlF4oqlgUjnRPRW7AWVZg/variables/local` returns EVERY
variable with `valuesByMode`, plus `variableCollections[].modes` (modeId → "Light"/"Dark").
That is **the entire collection, both modes, in one request** — no mode-switching, no
screenshots, no per-widget crawling. It also **retires the whole "#5 plugin export"
dependency**. Parse `meta.variables[].valuesByMode` × the mode map and reconcile straight
against `tailwind.css`.

**Painpoints that cost time here — check these FIRST:**
- **Token/scope:** `/variables/local` is gated to **Enterprise org files** + a token with
  `file_variables:read` scope. A plain token that works for `/v1/files/.../nodes` (geometry)
  may still `403` on `/variables/local`. Distinguish the errors: `{"status":403,
  "message":"Invalid token"}` = wrong/placeholder token (fixable); an Enterprise/scope
  message = the endpoint isn't available on this plan (fall back to the swatch-frame-in-dark
  MCP read, or the variables table screenshots).
- **The token is a tracked secret** (see `.claude/settings.local.json` — a prior
  `curl -H "X-Figma-Token: __TRACKED_VAR__" .../nodes` is already allow-listed). Claude
  can't read the raw value; have the user run the curl with the `!` prefix (real token
  substituted — NOT the literal `<your-figma-token>` placeholder, which 403s).
- **Reading hex off screenshots:** the variables table shows alpha as a rounded **%**, not
  8-digit hex. Convert `alpha = round(pct/100 × 255)` → 2-hex-digit; but adjacent alpha
  steps can share a displayed % (e.g. `e5`=89.8% and `e6`=90.2% both show "90%"). When a
  MCP leaf read gives an **exact** 8-digit hex, trust it over a %-inference. Fully-opaque
  colors read exactly off the swatch; only alpha overlays need the math.

**Rule.** To verify/generate ANY mode's tokens, reach for the **REST Variables API dump
first** (all modes, one call). Only if that's unavailable (plan/scope), fall back to
setting the **swatch-board frame** to the target mode and one `get_variable_defs`, then to
per-widget leaf reads, then to the variables-table screenshots — in that order of
preference. Never again assume "MCP reads light only."

**Caught now by — nothing.** This is about which tool to reach for, and the failure was
believing a tool could not do something it could — for months, at the cost of a multi-step slog
every time the dark column needed checking. No check can hold a belief about a tool. Rests on
attention.

---

## P9. A radius/spacing VALUE doesn't say WHICH corners/sides — geometry & composition come from `get_design_context` (StatusIcon, 2026-07-28)

**What happened.** Mapping the DS "Status Icon" pair, I gave each chip
`border-radius: 8px` on **all four corners**. The node actually rounds only the **outer**
corners — the left chip is `rounded-tl`/`rounded-bl`, the right chip is the same primitive
**mirrored** to `rounded-tr`/`rounded-br` — and is **square where the two meet**, so the
pair reads as **one segmented pill** with a 1px seam (`gap: space/00`). My all-corners
version composes into two separate lozenges with rounded inner corners — wrong, and the
segmentation is the component's whole visual identity.

**Root cause.** I inferred geometry from tools that can't carry it:
- `get_variable_defs` gave `radius/xs = 8` — a **value with no binding**; it never says
  *which corners* get the radius.
- `get_screenshot` rendered the variant at its native **65×28**, so the square inner
  corners were sub-pixel and it *looked* like two fully-rounded chips.
- `get_metadata` gave frame **sizes only**, no styling.

I never pulled `get_design_context` on the variant — the **only** read tool that returns
the per-corner CSS (`rounded-tl`/`rounded-bl`), the flex `gap`, and the mirror-transform
composition. I assumed uniform geometry from a value token + a thumbnail.

**Rules.**
- **A token VALUE (radius, spacing, border-width, inset) never tells you WHICH
  corner/side/edge it binds to, or how siblings compose.** `get_variable_defs` +
  `get_screenshot` are necessary but **not sufficient** for geometry.
- **Before assuming ANY geometry or composition — corner rounding, per-side border, gaps,
  segmentation, flex direction, overlap, z-order — pull `get_design_context` on the actual
  variant and read the real CSS.** It is the source of truth for structure/shape; the
  value bag and the small render are not.
- **When a component is a multi-part assembly (a "pair" / segmented unit), the seam
  treatment — which corners go square, where the gap is — IS the identity.** Verify it in
  `get_design_context`; never eyeball it from a low-native-res screenshot.

**Caught now by — checklist question 30**, added by #86 because this entry and P11 are the same
failure shipped twice and there was no line asking about it. It asks whether every bit of shape
— which corners round, which sides get a border, gaps, how siblings compose, which node owns
which elevation — was pulled from `get_design_context` on the actual variant. A person still
answers it; what changed is that the question now gets asked.

---

## P10. A DS elevation effect + a 1px border = ONE rim in Figma, TWO in CSS (Slider, 2026-08-03)

**What happened.** The DS Slider handle is 16px with a 1px `#fafafa` stroke and the
`cx/sliders/box-shadow` effect (drop + a 1px **inset highlight**). I wired the handle's
shadow to the existing composite `--shadow-30`, which bundles that inset highlight. The
knob rendered **blurry** — soft, undersized dark core.

**Root cause.** Figma paints an **inside stroke OVER** the effect's inner shadow, so the
DS render shows a **single** 1px light rim. CSS paints the `inset` box-shadow **inside**
the border, so you get **two** stacked near-white rings. Pixel-measured across the knob
centre — Figma (`4872:11285`, row 11): `#fafafa` · 14px `#494950` core · `#fafafa`. Ours:
`#fafafa` + `#f3f3f4` · 12px core · mirrored. At 16px, 2px of light rim reads as blur.

**Rules.**
- **When an element has BOTH a light 1px border and a DS elevation effect, use the
  DROP-ONLY shadow** (`--shadow-30-drop` / `-40-drop` / `-50-drop`) — the border already
  IS the highlight edge. The composites are for borderless surfaces.
- **The smaller the element, the more a 1px error reads as "blurry", not "off".** If a
  small control looks soft, diff the actual pixels against the Figma PNG (decode both,
  dump the scanline through the centre) — "looks blurry" is usually an extra ring or a
  half-pixel, and the scanline names it in one shot.

**Caught now by — checklist question 28**: has the live result been diffed against the Figma
render? The scanline through the knob centre *is* that diff, done properly — and it is what
turned "looks blurry" into "two light rings where Figma has one". Nothing can know that Figma
paints an inside stroke over an inner shadow and CSS does not.

---

## P11. `get_variable_defs` AGGREGATES DESCENDANTS — it never says which node OWNS a token (App Layout, 2026-08-04)

**What happened.** Mapping the App Layout shell I needed to know which frame carried
which elevation. `get_variable_defs` on `Main` (`662:2334`) returned `elevation/10`,
`/20`, `/30` **and** `/40` plus `surface/background` and `radius/md`. Querying its child
`Main Header` returned nearly the same bag; querying the grandchild `row` returned it
again minus two. Every level looks like it owns everything, because the tool walks the
whole subtree and flattens it. Three calls produced no answer; `get_design_context` on
the same node answered it in one, per element: `Main` = fill + top-only radius +
`elevation/10`, `Main Header` = same fill + full radius + `elevation/20`, `elevation/40`
= the breadcrumb `Floating Button` four levels down.

**Root cause.** `get_variable_defs` is a *set* of tokens in play, not a *map* of
bindings. Subtracting one node's set from its parent's feels like it isolates ownership
— it does not, because a node with no bindings of its own still reports its children's.

**Rule.** Use `get_variable_defs` to learn **which tokens are in play** (and their
values, and whether a property is bound at all). Use `get_design_context` to learn
**where they are bound**. Never infer ownership by set-subtraction across a parent/child
pair. This is the elevation/composition twin of P9.

**Corollary — a node with NO fill is a decision, not a gap.** The App Layout `Aside`
(`653:2078`) returns only type and spacing tokens: no colour at all. That is not a
missing value to fill in with "whatever the sidebar should be" — it is level 0, the
canvas showing through, and the shell reads wrong if you fill it. The mirror image of
"omission ≠ none": there, an omitted property means *cx renders its default, so pin the
no-op*; here, an omitted **fill** means *the DS deliberately wants none*. Both are read
off the same silence — the render tells you which.

**Caught now by — checklist question 30**, the same line P9 got. This is where "which node owns
which elevation" in that question comes from: `get_variable_defs` reports a node's whole
subtree, so three calls up and down a parent/child chain all look like they own everything, and
`get_design_context` answers it in one. The corollary — a node with no fill is a decision, not a
gap — stays on attention: only the render tells you whether silence means "cx renders its
default, pin the no-op" or "the DS wants none".

---

## The meta-rule

Every reconciliation has THREE inputs, and each needs its own tool:
1. **Token values** (`get_variable_defs`) — *what values exist*. A flat `name→value` bag,
   no bindings.
2. **The render** (`get_screenshot` per variant) — *where each value goes and in which
   state* (colors, which element, which state).
3. **Geometry & composition** (`get_design_context`) — *the actual shape*: per-corner
   radius, per-side borders, gaps, flex/overlap, segmentation. A value + a thumbnail
   cannot reveal this (see P9).

Using only one or two is how you ship a component that "passes" (build green, tokens
consumed) yet looks wrong. Always close the loop: pull tokens, read the render per variant,
**pull `get_design_context` for anything geometric**, then **diff your live result against
the Figma render** before declaring done.

**Caught now by — checklist questions 27, 30 and 28, one per input.** That lines up exactly:
27 is the render read per variant, 30 is the geometry pulled from `get_design_context`, 28 is
the closing diff. Input 1, the token values themselves, has no question of its own and needs
none — it is the only one of the three that cannot be got wrong by reaching for the wrong tool.
Until #86 there was no line for input 3, which is why P9 and P11 both shipped.
