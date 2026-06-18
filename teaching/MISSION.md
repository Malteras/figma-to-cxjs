# Mission

## Who

Ognjen — working on **figma-to-cxjs**, a component sandbox / generator. Figma frames
from the Telco Design System go in; convention-compliant CxJS (`index.tsx` /
`index.scss` / `model.ts`) comes out.

## Why this topic

The design-token layer shipped in **issue #5** (commit `cdd39d3`, branch
`github-5-generate-ds-tokens`). To keep generating correct components — and to extend
the token layer (elevation/shadows are still deferred) — Ognjen needs a working mental
model of **how tokens and variables flow through the two new framework versions**:

- **Tailwind CSS v4** — config-less, CSS-first `@theme` mechanism (issue #11)
- **CxJS v26** — runtime CSS-variable widget theming via `cx-theme-variables` (issue #12)

The end goal is not abstract framework trivia. It is: *when I write or review a
generated component, I know which layer a value should live in, why dark mode works
without `dark:` variants, and how the DS stays the single source of truth.*

## Definition of "done" for this learning track

Ognjen can, without looking it up:

1. Name the three consumers of a single DS value and the direction data flows between them.
2. Explain why declaring `--spacing-30` would be a bug.
3. Explain why dark mode needs no per-utility `dark:` variant and no preset re-run.
4. Read the `renderThemeVariables({...})` bridge in `src/index.tsx` and predict the CSS it emits.
5. Decide, for a new style need, whether it belongs in a Tailwind utility, the SCSS `$` mirror,
   or the CxJS preset bridge.

## Constraints / house rules

- Never modify Figma (read-only MCP only).
- This is a learning workspace under `teaching/` — not product code. Lessons are HTML.
