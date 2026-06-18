# 0002 — Elevation/shadow tokens: why deferred + proposed wiring

**Date:** 2026-06-18
**Lesson:** `lessons/0003-elevation-shadow-tokens.html`
**Status:** taught as a framing lesson; **Figma values pulled + patch drafted on branch (2026-06-18,
not committed)**; build green.

## CORRECTION — the "two diverging sources" framing was wrong

Pulled the real DS elevation from Figma (read-only). `get_variable_defs` (light) shows the effect
styles are **defined as compositions bound to the per-mode variables**, e.g.
`elevation/30 = Effect(DROP_SHADOW, color: elevation/30/color, offset:(0, elevation/30/y),
radius: elevation/30/blur, spread: elevation/30/spread) + Effect(INNER_SHADOW, color:
elevation/highlight, spread: elevation/highlight-spread)`. So there is **one source of truth —
the variables**; the effect styles are named bundles of them. They do NOT independently diverge.

The apparent divergence in the plugin export (`.claude/design-tokens.tokens.json`) was an **export
artifact**: the plugin baked the `/effect/*` block in *light/base* mode but exported `/semantic/*`
variables in *dark/default* mode, so the two blocks disagree. What's real: the **variables are
mode-aware and differ a lot** (shadow alpha ~8–25% light → ~40–90% dark; highlight `#fcfcfdf2`≈95%
light → `#fcfcfd14`≈8% dark).

## Real values captured (authoritative)

- **Light** ← Figma MCP `get_variable_defs` on `1267:2345` (page was in Light).
- **Dark** ← plugin export `/semantic/elevation/*` (collection default mode = Dark).
- DS scale: `elevation/10` (highlight-only inner), `/20 /30 /40 /50` (drop + inner highlight),
  `indent` (inner). `elevation/50` also has a 14px BACKGROUND_BLUR → backdrop-filter, NOT box-shadow.
- DS also ships `cx/*` effect styles mapping to CxJS keys: cx/button≈elev30, cx/button-hover≈elev40,
  cx/overlay/toast/tooltip/switch≈elev50, cx/section≈elev30.

## The non-obvious lesson

Shadows are *not* "just another color token." Two reasons elevation was deliberately left out of
the issue #5 pass (per `src/tailwind.css:18-20`):

1. **A shadow is a composite** (`offset offset blur spread color`, often layered). The Lesson-01
   dark-mode trick — "re-declare only the color var, everything follows" — fails because dark
   elevation changes blur/opacity/layering too (black drop on near-black surface is invisible;
   good dark elevation often adds a faint light ring). The *whole* `--shadow-*` composite must be
   re-declared per mode, not one color channel.
2. **Two Figma sources of truth**: the DS exposes elevation as both **effect styles** AND
   **per-mode variables**, and they can **diverge**. Colors had a single variable collection;
   elevation does not. Must decide which is authoritative before generating.

Also: the CxJS `defaultPreset` shadow keys are hardcoded black `rgba` (NOT `var()` refs), so
widgets do not follow dark mode today — and there are many keys, not one: `boxShadow`,
`overlayBoxShadow`, `focusBoxShadow`, `buttonBoxShadow`, `sectionBoxShadow`, `tooltipBoxShadow`, …
(`ThemeVariables.ts:301+`, `presets/default.ts`).

## v4 gotcha to respect when implementing

The `shadow` family dropped a notch in v4 + gained `-xs`: v3 `shadow-sm`→v4 `shadow-xs`, v3
`shadow`→v4 `shadow-sm`. Map DS steps explicitly. (`css-conventions.md` §"v4 scale shift".)

## Proposed wiring (recommendation — not yet ratified by the user / DS owners)

1. Source of truth = the **per-mode variables**; effect styles used to name/verify steps;
   divergences flagged, not silently resolved.
2. Re-declare whole `--shadow-*` composites per mode in `tailwind.css` (colors pattern, full string).
3. Mirror `$shadow-*: var(--shadow-*)` in `_tokens.scss`.
4. Patch the `index.tsx` bridge to point shadow keys at `--shadow-*` (fixes the black-on-black default).
5. Define the elevation-step → CxJS-key map explicitly (resting=`boxShadow`, overlay/modal=`overlayBoxShadow`, …).

## Patch drafted (working tree on `github-5-generate-ds-tokens`, NOT committed)

- `src/tailwind.css` — `--shadow-10..50` + `--shadow-indent` in `@theme` (light) + dark re-declares
  in BOTH dark selectors (matching the color pattern). Deferral comment replaced.
- `src/_tokens.scss` — `$shadow-10..50` + `$shadow-indent` as `var()` refs (mode-reactive).
- `src/index.tsx` — bridge: `boxShadow`/`sectionBoxShadow`/`buttonBoxShadow`→`--shadow-30`,
  `buttonHoverBoxShadow`→`--shadow-40`, `overlayBoxShadow`→`--shadow-50`. Rest cascade via
  defaultPreset (toast/tooltip→overlay, switch→box-shadow, slider→button).
- **Build green** (`vite build`). Bridge shadows (`--shadow-30/40/50`) verified present in dist CSS
  in BOTH modes. `--shadow-10/20/indent` light are tree-shaken until a `shadow-*` utility uses them
  (expected v4 on-demand, same as `--leading-md`); dark always present (static blocks).

## Still open / decisions for the user

- `elevation/50` BACKGROUND_BLUR (14px) not represented — needs `backdrop-blur-[14px]` on overlay
  surfaces, or a `--blur`/backdrop token. Deferred.
- Whether to commit this as its own commit or fold into the #5 branch (it was out of #5's AC).
- Confirm the cx/* → elevation-step mapping with DS owners if button/overlay shadows look off.
- Lesson 03 HTML still frames this as "two diverging sources" — refine to "one source (variables);
  effect styles are bound compositions" when next editing lessons.
