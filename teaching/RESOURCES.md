# Resources

Ordered: primary sources (this repo / installed packages) first — they are authoritative
for *this* project. External docs second, for the framework mechanics in general.

## Primary — in this repo (trust these first)

- **`src/tailwind.css`** — the live Tailwind v4 `@theme` block + the two dark-mode override
  blocks. The single source of truth for DS values. ★ canonical
- **`src/_tokens.scss`** — the SCSS `$` mirror (colors/radius/type are `var()` refs;
  spacing is px literals).
- **`src/index.tsx`** — the `renderThemeVariables({...defaultPreset, ...})` bridge (CxJS side).
- **`node_modules/cx-theme-variables/src/ThemeVariables.ts`** — authoritative for the CxJS
  side: the ~288-entry `variableMap` (camelCase → `--cx-*`) and `renderThemeVariables`. ★
- **`node_modules/cx-theme-variables/src/presets/default.ts`** — `defaultPreset` values, many
  cross-referencing each other via `var(--cx-*)`.
- **`.claude/css-conventions.md`** — the canonical *written* explanation. Sections
  "Design Tokens & Tailwind v4" and "CxJS Widget Theming (v26)".

## External — framework mechanics

- **Tailwind v4 — Theme variables**: https://tailwindcss.com/docs/theme — `@theme`, namespace →
  utility-family mapping. ★ official
- **Tailwind v4 — Functions & directives**: https://tailwindcss.com/docs/functions-and-directives
- **Tailwind v4 launch post** (dynamic spacing `calc(var(--spacing) * n)`):
  https://tailwindcss.com/blog/tailwindcss-v4
- **Tailwind v4 — padding/spacing**: https://tailwindcss.com/docs/padding
- **CxJS repo**: https://github.com/codaxy/cxjs — framework source (v26).
- **MDN — Using CSS custom properties**:
  https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_cascading_variables/Using_CSS_custom_properties —
  the cascade/inheritance that makes the dark-mode trick work.

## Communities (for wisdom — when a question needs real practitioners)

- **CxJS GitHub Discussions / Issues**: https://github.com/codaxy/cxjs/issues — small but it's
  where the maintainers (Codaxy) answer.
- **Tailwind GitHub Discussions**: https://github.com/tailwindlabs/tailwindcss/discussions —
  active; the "Theming best practices in v4" thread is directly relevant.
