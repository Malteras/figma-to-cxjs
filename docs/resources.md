# Token / theming resources

Where to look when working on the Figma → CxJS token layer. Primary sources (this repo
and installed packages) are authoritative for *this* project; external docs cover the
framework mechanics in general.

## Primary — in this repo (trust these first)

- **`src/tailwind.css`** — the live Tailwind v4 `@theme` block, the two dark-mode override
  blocks, and the `--cx-*` component-token layer. The single source of truth for DS values. ★
- **`src/_tokens.scss`** — the SCSS `$` mirror (colors/radius/type are `var()` refs;
  spacing is px literals; plus the `$cx-*` component mirror).
- **`src/index.tsx`** — the `renderThemeVariables({ ...defaultPreset, ... })` bridge, and the
  `dsCoveredWidgetKeys` strip that keeps the static `--cx-*` layer authoritative (CxJS side).
- **`.claude/css-conventions.md`** — canonical written rules: "Design Tokens & Tailwind v4"
  and "CxJS Widget Theming (v26)".
- **`.claude/cxjs/INDEX.md`** — the router into the CxJS rules: look up the file you are
  about to write. The rules themselves are in the seven topic files beside it in `.claude/cxjs/` (CxJS v26
  component/TypeScript conventions).
- **`docs/figma-to-cxjs-token-migration-issues.md`** — the issues log (every problem hit moving
  tokens out of Figma and onto the three layers, and how each was resolved).

## Primary — in installed packages

- **`node_modules/cx-theme-variables/build/ThemeVariables.{d.ts,js}`** — authoritative for the
  CxJS side: the `ThemeVariables` interface and the `variableMap` (camelCase key → `--cx-*` CSS
  custom property). **This is the authority for `--cx-*` token names** — drive generated names
  from it, not from raw DS slugs (e.g. `cx-checkbox/checkbox-size` → `--cx-checkbox-size`). ★
- **`node_modules/cx-theme-variables/build/presets/default.{d.ts,js}`** — `defaultPreset` values
  (many cross-reference each other via `var(--cx-*)`; shadow keys are hardcoded black `rgba`).
- **`node_modules/cx-theme-variables/src/variables.scss`** — the SCSS configuration surface
  (`$cx-default-*` with `!default`, order-sensitive before the widget CSS is generated).

## External — framework mechanics

- **Tailwind v4 — Theme variables**: https://tailwindcss.com/docs/theme — `@theme`, namespace →
  utility-family mapping. ★ official
- **Tailwind v4 — Functions & directives**: https://tailwindcss.com/docs/functions-and-directives
- **Tailwind v4 launch post** (dynamic spacing `calc(var(--spacing) * n)`):
  https://tailwindcss.com/blog/tailwindcss-v4
- **Tailwind v4 — padding/spacing**: https://tailwindcss.com/docs/padding
- **CxJS repo** (framework source, v26): https://github.com/codaxy/cxjs
- **MDN — Using CSS custom properties**:
  https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties
  — the cascade/inheritance that makes the dark-mode trick (and the runtime-override gotcha) work.

## Communities (when a question needs real practitioners)

- **CxJS GitHub Discussions / Issues**: https://github.com/codaxy/cxjs/issues — small, but where
  the maintainers (Codaxy) answer.
- **Tailwind GitHub Discussions**: https://github.com/tailwindlabs/tailwindcss/discussions —
  active; the "Theming best practices in v4" thread is directly relevant.
