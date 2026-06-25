# Figma → CxJS Migration Pitfalls

Hard-won mistakes from real DS components. Read this BEFORE mapping a component —
it is the "what actually bit us" companion to `figma-to-cxjs-mapping.md`. Each entry
is a concrete failure, its root cause, and the rule that prevents it.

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

---

## P3. Reused values have no dedicated token — bind to the one that exists

**Why.** The DS reuses #51515c (`accent/background`, surfaced as `cx-radio/checked-color`)
for BOTH the dot and the selected ring. There is no `selected-ring-color` token. If you
wait for a "correct-sounding" token you'll never find one and may invent a wrong mapping.

**Rule.** When two elements share a value in the render, bind both to whichever existing
token carries that value (here: `--cx-radio-checked-color` for dot *and* checked
`border-color`). Faithful to the DS = same value, even if the token name only mentions
one of the uses.

---

## P4. (carried) Size comes from a sibling widget's token; the obvious one is dead

cx v26 derives the Radio box size from `--cx-checkbox-size`, NOT from
`--cx-radio-radio-size` (a dead/unread token). Don't wire the obvious-named token;
verify the rendered `width/height` live. See `issue-15-component-token-layer` memory.

---

## P5. (carried) `vite preview` serves stale `dist`

Use `vite dev` for live verification — `vite preview` can serve a half-rebuilt `dist`
and throw a minified `reading 'data'` error. Verify against the dev server.

---

## The meta-rule

Every kind-1 widget reconciliation has TWO inputs: the **token values** (`get_variable_defs`)
and the **render** (`get_screenshot` / the node visual). Tokens tell you *what values
exist*; the render tells you *where each value goes and in which state*. Using only one
is how you ship a component that "passes" (build green, tokens consumed) yet looks wrong.
Always close the loop: pull tokens, read the render per variant, then **diff your live
result against the Figma render** before declaring done.
