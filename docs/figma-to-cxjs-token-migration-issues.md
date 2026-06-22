# Figma → CxJS token migration: issues log

A running record of every problem hit while moving the Telco Design System tokens
out of Figma into this project and mapping them onto the three consumer layers —
**Tailwind v4 `@theme`**, the **SCSS `$` mirror**, and **CxJS v26 `cx-theme-variables`**.
Spans issues #5 (primitive + semantic layer), #11 (Tailwind v4 setup), #12 (CxJS v26
theming conventions), and #15 (component-token layer).

Format per entry: **Symptom → Cause → Resolution** (with a **Status** when something
is unresolved or only partially solved).

> Hard constraint throughout: **Figma is read-only.** Only read/inspect MCP tools
> were used — nothing was ever written back or published.

---

## 1. Getting the values out of Figma (provenance)

### 1.1 The plugin export returns the *default* mode, not the page's applied mode
- **Symptom:** the "Design Tokens" plugin export (`.claude/design-tokens.tokens.json`)
  gave **dark** color values even though the Figma page was viewed in Light.
- **Cause:** that plugin exports each variable collection's **default mode**, which for
  the DS Colors collection is **Dark** — independent of whatever mode the page is set to.
- **Resolution:** treat the plugin export as the **dark** source of truth, and read
  **light** values separately via the Figma MCP `get_variable_defs` with the page set to
  Light. Two sources, one per mode.

### 1.2 Figma MCP only returns *bound* values on the current page
- **Symptom:** a few light color values came back missing from `get_variable_defs`.
- **Cause:** MCP returns values for variables actually **bound on the inspected frame/page**.
  Colors not referenced on the Colors page (e.g. `global/text-consistent`,
  `overlay/backdrop`, `global/text-subtle`) weren't returned for light mode.
- **Resolution (partial):** filled them from name semantics / reused the dark value where
  the name implies it's mode-constant.
- **`global/text-subtle` light value — RESOLVED (2026-06-22).** The assumed `#95999d`
  (dark value reused) was **wrong** and rendered disabled/subtle text too blue-grey. The
  Button frame binds it, so `get_variable_defs` on `28:5` in light mode returned the real
  value: **`#7a7a85`**. Fixed the light `--color-global-text-subtle` (dark stays `#95999d`,
  the genuine exported dark value). Surfaced by a disabled-Button visual mismatch.
- **Status: PARTIAL.** Two light values remain assumptions (not bound on any inspected
  frame yet): `global/text-consistent` = `#ffffff` and `overlay/backdrop` = `#ffffff`
  (both constant by name). Confirm if a frame ever binds them.

### 1.3 DS name typos
- **Symptom:** several DS token names are misspelled (`warrning`, `background-sublte`,
  `backgorund-hover`).
- **Cause:** typos baked into the published DS variable names.
- **Resolution:** **reproduce them verbatim** (token-name rule) across all layers — do not
  "fix" them, or the generated names stop matching the DS. They round-trip everywhere:
  `--color-warrning-background`, `$color-danger-background-sublte`, etc.

---

## 2. Tailwind v4 mechanics (`@theme`)

### 2.1 No `tailwind.config.js`
- **Cause:** Tailwind v4 is config-less; the theme is declared in CSS via `@theme`.
- **Resolution:** all DS primitives/semantics live in `src/tailwind.css` `@theme`. Each
  `--<namespace>-<key>` both emits a `:root` custom property **and** generates a utility
  family.

### 2.2 Namespace decides which utilities are generated
- **Symptom:** a custom property emitted but no utility class worked.
- **Cause:** only the recognised namespaces generate utilities (`--color-*` → `bg/text/border…`,
  `--radius-*` → `rounded-*`, `--text-*` → font-size `text-*`, `--font-weight-*` → `font-*`,
  `--shadow-*` → `shadow-*`). A property under a non-namespace prefix emits the var but **no**
  utility.
- **Resolution:** name DS tokens under the correct namespace deliberately. Tokens that are
  *only* consumed by `var()` (not as utilities) are fine under a custom prefix — see 4.x/5.x.

### 2.3 Unused `@theme` vars are tree-shaken from the build
- **Symptom:** some `@theme` vars (`--leading-md`, `--text-xl`, `--font-weight-medium`) were
  absent from the compiled CSS.
- **Cause:** v4 emits `@theme` vars **on demand** — only if a utility or a `var()` reference
  uses them. Unreferenced ones are dropped (normal behaviour).
- **Resolution:** not a bug; definitions are present in source. Anything that must appear in
  output has to be referenced. This directly informed the #15 decision in 6.6.

### 2.4 v4 scale shift (easy to miss)
- **Cause:** `rounded` / `shadow` / `blur` each dropped a notch and gained an `-xs` step
  (v3 `rounded-sm` → v4 `rounded-xs`; bare `rounded` is now smaller).
- **Resolution:** always use the explicit step; documented in `css-conventions.md`.

---

## 3. Spacing tokens — the shadowing trap

### 3.1 A named `--spacing-30` token *shadows* the dynamic `p-30` utility
- **Symptom:** mapping DS `space/30` → `--spacing-30` would silently break/shadow Tailwind's
  dynamically generated `p-30`/`m-30`.
- **Cause:** v4 generates every numeric spacing utility on demand from a single `--spacing`
  base via `calc(var(--spacing) * n)`. Defining a **named** `--spacing-30` overrides that.
- **Resolution:** the DS spacing scale (`space/00`–`80` = 1/2/4/6/8/12/16/20/24/32/40px) **is**
  Tailwind's stock 4px grid, so emit **no `--spacing-*` tokens at all**. Use stock utilities in
  JSX (`p-3`=12, `p-4`=16, …) and `$space-*` px literals in `_tokens.scss` for SCSS-only rules.
  Codified as Forbidden Pattern #5 in `css-conventions.md`.

### 3.2 Component tokens that alias spacing have no CSS var to point at (#15)
- **Symptom:** the component layer wants `var()` indirection, but there's no `--spacing-*` var.
- **Cause:** direct consequence of 3.1 — spacing intentionally has no CSS custom property.
- **Resolution:** component tokens that alias a spacing primitive emit the **px literal**
  directly (`--cx-button-padding-x: 8px`). Lossless: spacing is mode-independent, so no
  reactivity is lost. (Radius/type/border *do* have vars, so those keep the `var()` seam.)

---

## 4. The SCSS `$` mirror

### 4.1 Tailwind directives must NOT live in SCSS
- **Symptom:** `@theme` / `@apply` / `@import "tailwindcss"` inside `.scss` silently fail.
- **Cause:** Sass pre-processes and mangles those directives before Tailwind ever sees them.
- **Resolution:** directives live only in the CSS entry (`src/tailwind.css`). SCSS uses `$`
  variables or raw `var(--token)`.

### 4.2 SCSS `$` vars must reference `var()` to stay mode-reactive
- **Cause:** if the SCSS mirror inlined hex values, dark mode wouldn't cascade.
- **Resolution:** every color/radius/type `$` var is a `var(--token)` ref (single source of
  truth = the CSS custom property). Only `$space-*` are px literals (no CSS var exists).

### 4.3 SCSS import chain
- **Cause:** importing `.scss` directly in `.tsx` is forbidden; styles chain through parent
  `index.scss` files; `_tokens.scss` is consumed via `@use "../_tokens" as *`.
- **Resolution:** documented in `css-conventions.md`. Note: `_tokens.scss` is **not `@use`d
  anywhere yet** — it's a library for future component SCSS, validated standalone with `npx sass`.

---

## 5. Dark mode

### 5.1 Making dark mode "free"
- **Resolution:** dark overrides re-declare **only** the `--color-*` vars, in two selectors
  kept identical: `:where(.dark, [data-theme="dark"])` (explicit opt-in) and
  `@media (prefers-color-scheme: dark)` scoped to `:root:not(.light):not([data-theme="light"])`
  (OS preference, unless forced light). Because every layer reads colors via `var(--color-*)`,
  the change cascades with no `dark:` variants and no re-run of the CxJS bridge.

---

## 6. CxJS widget theming bridge (#12, #15) — the hard part

### 6.1 v25 → v26 theming shift
- **Cause:** v25 themed widgets by overriding SASS vars and **recompiling**. v26 compiles
  widget CSS to read `var(--cx-*)` at **runtime**; `renderThemeVariables(preset)` injects one
  `<style>` mapping camelCase preset keys → `--cx-*` (via the package's `variableMap`).
- **Resolution:** drive the theme through `renderThemeVariables` in `src/index.tsx`; never pile
  utility classes or `!important` onto widget internals.

### 6.2 The #5 bridge only covered ~7 global keys
- **Symptom:** widgets used DS colors/radius globally but per-widget metrics (button padding,
  input width, section radius) still fell back to `defaultPreset`.
- **Cause:** #5 only mirrored the DS **CxTheme** collection (~7 global keys). The DS
  **Components** collection (115 vars / 18 cx-* widgets) was never touched.
- **Resolution:** issue #15 generated the component-token layer (the rest of this section).

### 6.3 The circular self-reference (the core #15 gotcha)
- **Symptom:** the issue's literal plan — wire `buttonPaddingX: "var(--cx-button-padding-x)"` —
  would emit `--cx-button-padding-x: var(--cx-button-padding-x)`.
- **Cause:** `cx-theme-variables` **already owns the `--cx-*` namespace**;
  `renderThemeVariables` is what writes `--cx-button-padding-x`. Pointing that key at a var of
  the same name is a CSS variable cycle → invalid → widget falls back to nothing.
- **Resolution:** the component token layer **is** the `--cx-*` variables. Define them directly
  (static layer) with DS values; don't route them back through `renderThemeVariables`.

### 6.4 First wrong turn: a `--ds-cx-*` prefix
- **Symptom:** to dodge 6.3 the layer was first emitted as `--ds-cx-*` and wired
  `buttonPaddingX: "var(--ds-cx-button-padding-x)"`.
- **Cause:** that avoids the cycle but **breaks the automatic connection** — the widget CSS
  reads `--cx-button-padding-x`, not `--ds-cx-*`, so it only works via the manual indirection.
- **Resolution (user correction):** use the **real `--cx-*` / `$cx-*` names**. They already
  exist in the cx variable system; matching them is what makes theming apply automatically.

### 6.5 The cascade-override problem
- **Symptom:** defining `--cx-*` in a static `:root{}` in `tailwind.css` still didn't apply —
  `defaultPreset` values won.
- **Cause:** `renderThemeVariables(defaultPreset)` appends its `<style>` to `document.head` at
  runtime, which lands **after** the bundled `tailwind.css` in the cascade. Equal specificity →
  last wins → the runtime defaults override the static DS layer.
- **Resolution:** keep the static `--cx-*` layer authoritative by **stripping the DS-covered
  per-widget keys from the preset** before calling `renderThemeVariables`
  (`for (const k of dsCoveredWidgetKeys) delete themePreset[k]`). `themeVariablesToStyle` skips
  absent keys, so those `--cx-*` vars are never re-emitted and the static values stand.
  Uncovered keys (grid/chart/slider/progressBar/state-mix) keep their `defaultPreset` values.

### 6.6 Tree-shaking would drop a static layer in `@theme`
- **Symptom:** putting the component layer inside `@theme` risked it being tree-shaken (see 2.3),
  since nothing references it via a *utility*.
- **Resolution:** emit the component layer as a plain `:root{}` block (regular CSS, passed
  through verbatim by Tailwind) — **not** `@theme`. These generate no utilities and must not be
  shaken. Verified all 115 survive in the compiled CSS.

### 6.7 Token name ≠ raw DS slug for some widgets
- **Symptom:** the deterministic `slash → kebab` transform produced `--cx-checkbox-checkbox-size`,
  but the widget reads `--cx-checkbox-size`.
- **Cause:** the DS prop name repeats the widget (`cx-checkbox/checkbox-size`), while cx's
  `variableMap` collapses it to `checkboxSize → --cx-checkbox-size`.
- **Resolution:** drive the static layer's names from cx's **`variableMap`** (the authority),
  not the raw DS slug. Only `checkbox-size` diverged; the other 113 slugs matched.

### 6.8 A DS token with no cx variable
- **Symptom:** `cx-radio/radio-size` has no `radioSize` key anywhere in `variableMap`.
- **Cause:** in cx v26 radio size is derived from `--cx-checkbox-size` — there is no separate
  radio-size variable.
- **Resolution / Status: PARTIAL.** Emitted as `--cx-radio-radio-size` for completeness (the
  user wanted all 115 present) but it is **dead** — nothing reads it. Documented inline. Of the
  115 tokens: 114 are live cx variables, 1 (radio-size) is unread.

### 6.9 The 9 raw literals
- **Cause:** 9 component tokens are not aliases but raw values: `cx-input/width=220`,
  `cx-input/background-color=#02020300`, `cx-tooltip/border-color=#ffffff00`,
  `cx-window/border-color=#ffffffff`, and 5× `border-width:0`.
- **Resolution:** emit them as literals directly (e.g. `--cx-input-width: 220px`,
  `--cx-tooltip-border-color: #ffffff00`), not as broken `var()` aliases.

### 6.10 A missing primitive: `border.base`
- **Symptom:** component tokens reference `primitive.border.base` (1px) but #5 never emitted it.
- **Resolution:** added `--border-base: 1px` to `@theme` and `$border-base` to `_tokens.scss`.
  (It lives in `@theme`; it survives tree-shaking because the component layer references it via
  `var(--border-base)`.)

---

## 7. Elevation / shadow tokens (#5 follow-up, shipped in commit `4ecacab`)

### 7.1 Shadows break the simple color cascade
- **Symptom:** elevation didn't fit the "one value, three consumers, dark re-declares color"
  model.
- **Cause:** a shadow is a **composite** (`offset offset blur spread color`, often layered), and
  the dark version changes blur/opacity/layering, not just a color channel (a black drop shadow on
  a near-black surface is invisible; good dark elevation adds a faint light ring). The DS shadow
  alpha runs ~8–25% in light vs ~40–90% in dark; the 1px inset "highlight" edge goes `#fcfcfdf2`
  (~95%) light → `#fcfcfd14` (~8%) dark.
- **Resolution:** re-declare the **whole** `--shadow-10..50` / `--shadow-indent` composite per mode
  (same pattern as colors, but the full string, not one channel). Mirror `$shadow-*: var(--shadow-*)`
  in `_tokens.scss`. Each = DS drop shadow + the 1px inset highlight.

### 7.2 "Two diverging sources of truth" was a misread (export artifact)
- **Symptom:** the plugin export made it look like the DS exposes elevation as both **effect
  styles** and **per-mode variables** with *diverging* values — implying you must pick which is
  authoritative.
- **Cause:** reading Figma directly (`get_variable_defs`) showed the effect styles are **defined as
  compositions bound to the per-mode variables** (e.g. `elevation/30` = a DROP_SHADOW whose
  color/offset/blur/spread are the `elevation/30/*` variables + an INNER_SHADOW from
  `elevation/highlight`). So there is **one source of truth — the variables**; the effect styles are
  named bundles of them and do **not** independently diverge. The apparent divergence was an
  **export artifact**: the plugin baked the `/effect/*` block in *light/base* mode but exported the
  `/semantic/*` variables in *dark/default* mode (collection default = Dark), so the two blocks
  disagreed — see issue 1.1.
- **Resolution:** source of truth = the **per-mode variables**; effect styles used only to name and
  verify the steps. (The DS also ships `cx/*` effect styles that map to CxJS keys:
  cx/button≈elev30, cx/button-hover≈elev40, cx/overlay+toast+tooltip+switch≈elev50, cx/section≈elev30.)

### 7.3 `defaultPreset` shadows are hardcoded black (don't follow dark mode)
- **Symptom:** before the bridge patch, widget shadows stayed dark-on-dark in dark mode.
- **Cause:** the CxJS `defaultPreset` shadow keys (`boxShadow`, `overlayBoxShadow`, `buttonBoxShadow`,
  `sectionBoxShadow`, `tooltipBoxShadow`, …) are hardcoded black `rgba`, **not** `var()` refs, so they
  never follow the DS mode switch.
- **Resolution:** the `index.tsx` bridge points the covered shadow keys at the mode-reactive
  `--shadow-*` tokens (`boxShadow`/`buttonBoxShadow`/`sectionBoxShadow`→`--shadow-30`,
  `buttonHoverBoxShadow`→`--shadow-40`, `overlayBoxShadow`→`--shadow-50`); the rest cascade via
  defaultPreset's own var() refs (toast/tooltip→overlay, switch→box-shadow, slider→button).

### 7.4 `elevation/50` carries a backdrop blur that box-shadow can't express
- **Status: PARTIAL.** `elevation/50` also carries a 14px `BACKGROUND_BLUR` in the DS — a
  `backdrop-filter`, **not expressible in `box-shadow`**. Apply `backdrop-blur-[14px]` on overlay
  surfaces separately. Not bundled into the shadow token.
- **Status: OPEN (DS-owner confirmation).** The `cx/* → elevation-step` mapping in 7.2 was inferred;
  confirm with the DS owners if button/overlay shadows look off.

---

## 8. Tooling & verification

### 8.1 No test framework
- **Cause:** this is a token generator / sandbox; there's no unit-test harness, no
  `npm run typecheck`/`test` script.
- **Resolution:** the verification gate is **`vite build` green + grep the compiled CSS for the
  DS values + `npx sass` compile of `_tokens.scss` + `npx tsc --noEmit`**.

### 8.2 The CSS minifier rewrites values (tripped up verification)
- **Symptom:** three #15 tokens looked "missing" from the compiled CSS.
- **Cause:** lossless minification — `#ffffff00` → `#fff0`, `#ffffffff` → `#fff`, and the last
  declaration in a block drops its trailing `;`.
- **Resolution:** verify against the minified forms (and normalise whitespace). All 115 tokens
  confirmed present.

### 8.3 `tsc` noise
- **Symptom:** `npx tsc --noEmit` prints dozens of errors.
- **Cause:** missing ambient types (`@types/node`, `intl-io`) and internal `.d.ts` of
  vite/sass/cx — environment noise, not project code.
- **Resolution:** filter to `^src/`. Only one src error exists and it's **pre-existing**:
  `import.meta.hot` is optional (TS2532) on the `// remove later` scaffold line in `index.tsx`.
- **Status: UNRESOLVED (out of scope).** The scaffold `import.meta.hot` error predates this work
  and was left untouched.

### 8.4 `import type` is forbidden by repo convention
- **Symptom:** the strip loop wanted the `ThemeVariables` type.
- **Cause:** `cx-theme-variables` exports `ThemeVariables` as a type-only interface; importing it
  as a value risks an ESM "no such export" at runtime, and `import type` is banned by `CLAUDE.md`.
- **Resolution:** tsconfig is non-strict, so `delete` on a preset key needs no special typing —
  avoided importing the type entirely.

---

## 9. cx widget defaults are a SUPERSET of the DS (not just a token gap)

### 9.1 The DS frame defines only a subset of a widget's styling
- **Symptom:** after every DS **token** was reconciled (colors, shadows, metrics all
  correct, build green, audit clean), the rendered Button still **behaved** unlike
  the DS — it dipped on press and grew a faint border on hover. A token audit could
  never catch it: every token value *was* right.
- **Cause:** the migration layers (#5/#15) reconcile the **values the DS defines**.
  But a CxJS widget ships a **full stylesheet** — a *superset* — with props and
  states the DS frame never specified: `:active { top: 1px }` (DS active is a bg
  change only), `:hover { border-color: color-mix(…hover-state-mix…) }` (DS neutral
  hover border is transparent), and a `:focus` ring (DS spec sheets show no focus
  state). These are **not tokens we mis-mapped** — they're cx defaults with no DS
  counterpart.
- **Resolution:** a per-widget **default-superset audit** is now a mapping step —
  classify each cx default as plumbing (keep) / a11y (keep, reconcile-or-report) /
  cx-added visual (decide with the user), and strip the unsanctioned ones via the
  `src/theme/maps/<widget>.scss` map-merge. Full rule + buckets in
  `.claude/figma-to-cxjs-mapping.md` §6; PRD Step 4b.
- **Worked (Button):** strict-strip chosen — `top: 0` / `border-color: transparent`
  nulled in the base state map (verified in compiled CSS); `:focus` ring kept for
  a11y.
- **Status: PARTIAL (per-widget, ongoing).** Only Button has been audited. Every
  future widget needs the same pass. The Button `:focus` token
  (`--cx-theme-focus-box-shadow`) is **un-reconciled** — DS defined no focus state;
  confirm a DS focus spec or accept the cx default.

### 9.2 The Figma MCP is itself a subset — prototype MOTION is invisible to it
- **Symptom:** the Button's `transition` was first stripped to `none` (§6 audit) on
  the reasoning "the DS frame is static, so there's no motion." In the running app
  the hover then snapped instead of fading — *less* DS-faithful, not more.
- **Cause:** the Figma **MCP** read tools (`get_design_context` / `get_metadata` /
  `get_variable_defs` / `get_screenshot`) return only the **static** design. A
  component's motion lives in the **prototype layer** as `reactions[].transition`
  (Smart Animate · easing · duration), which **no MCP tool exposes**. "MCP shows no
  `transition`" was misread as "the DS has no motion" — the DS *did* define it.
- **Resolution:** read the prototype via the **Figma REST API** —
  `GET /v1/files/:key/nodes?ids=…` returns each node's `interactions`/`reactions`
  with `transition: { type, easing, duration }` (needs a `file_content:read` token)
  — or off the **Prototype tab**. The Button's idle→hover is **Smart Animate · Ease
  Out · 300ms** (Neutral/Primary/Subtle/Link; Danger unset → normalized). Tokenized
  as `--duration-base: 0.3s` / `--easing-standard: ease-out` (mode-independent,
  plain `:root`) and `transition` **restored** to `all var(--duration-base)
  var(--easing-standard)`. The §6 audit rule now carries a ⚠️: never infer absent
  motion from MCP silence.
- **Status: NOTE (general).** Any animated widget needs its motion read from the
  prototype, not the MCP. The DS exposes motion only as prototype settings, not as
  published variable tokens, so our `--duration-*`/`--easing-*` are observed values,
  not mirrored DS token names.

## Quick status summary

| Area | Status |
| --- | --- |
| Plugin export default-mode quirk | Solved (use as dark source) |
| MCP missing light values | **Partial** — `text-subtle` resolved to `#7a7a85` (was `#95999d`); 2 assumptions remain (`text-consistent`, `overlay/backdrop`) |
| DS name typos | Solved (reproduced verbatim) |
| Tailwind v4 namespaces / tree-shaking | Solved (understood + leveraged) |
| Spacing shadowing `--spacing-30` | Solved (emit no spacing tokens) |
| SCSS directives-in-Sass | Solved (directives stay in CSS) |
| Dark mode cascade | Solved (re-declare colors only) |
| Elevation `box-shadow` | Solved (one source = per-mode variables); `elevation/50` backdrop-blur **partial**; `cx/*`→step mapping **open** (DS-owner confirm) |
| `--cx-*` circular self-reference | Solved (static layer, not re-wired) |
| `--ds-cx-*` wrong prefix | Solved (real cx names) |
| Runtime cascade override | Solved (strip covered keys from preset) |
| `checkbox-size` name divergence | Solved (drive names from `variableMap`) |
| `radio-size` dead token | **Partial** — emitted but unread (no cx var) |
| 9 raw literals | Solved (emitted as literals) |
| Missing `border.base` | Solved (added `--border-base`) |
| Verification vs minifier | Solved (check minified forms) |
| Pre-existing `import.meta.hot` tsc error | **Unresolved** (out of scope, scaffold) |
| cx default superset (press/tint/focus not in DS) | **Partial** — Button leaks stripped (strict); per-widget audit ongoing; Button `:focus` token un-reconciled |
| Prototype motion invisible to MCP | Solved (read via REST API) — Button transition restored to DS prototype timing (Smart Animate · Ease Out · 300ms), tokenized; rule carries a ⚠️ |
