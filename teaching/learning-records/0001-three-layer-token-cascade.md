# 0001 — The three-layer token cascade

**Date:** 2026-06-18
**Lesson:** `lessons/0001-three-layer-token-cascade.html`
**Status:** taught (interactive lesson delivered); not yet confirmed mastered by learner

## What was taught

The core mental model for issue #5's token layer:

- One DS value is declared once in the Tailwind v4 `@theme` block (`src/tailwind.css`) and read
  by **three** consumers: (1) Tailwind utility families, (2) the SCSS `$` mirror
  (`_tokens.scss`, `var()` refs so they stay reactive), (3) CxJS v26 `--cx-theme-*` via the
  `renderThemeVariables({...})` bridge in `src/index.tsx`.
- Tailwind v4 = config-less; `@theme` var both emits a `:root` custom prop AND generates a
  utility family (namespace decides which). Utilities are tree-shaken (generated on demand).
- No `--spacing-*` tokens: v4 generates spacing dynamically as `calc(var(--spacing)*n)`; the DS
  scale == stock 4px grid; a named `--spacing-30` would shadow `p-30`.
- CxJS v26 shift: widgets read `var(--cx-*)` at runtime (v25 recompiled SASS). `renderThemeVariables`
  maps camelCase preset keys → `--cx-*` via `variableMap` and injects one `<style>` tag.
- Dark mode is free: every layer references the same `--color-*` via `var()`; dark re-declares
  only `--color-*`, so the change cascades — no `dark:` variants, no preset re-run.

## Assumed prior knowledge (verify if it turns out shaky)

- Comfortable with CSS custom properties + the cascade/inheritance (the lesson leans on this
  hard but does not teach it). If this is shaky, a prerequisite micro-lesson on `var()` cascade
  would help.
- Knows what the repo's `index.tsx` / `index.scss` / `model.ts` structure is (works in it daily).

## Zone of proximal development — candidate next lessons

1. ~~**Authoring / which-layer**~~ — DONE as **Lesson 02** (`0002-which-layer-auditing-a-component.html`):
   decision tree + two click-to-flag audit exercises (SCSS + TSX) + bridge "predict the emitted CSS"
   check. Covers mission done-items #4 (predict bridge CSS) and #5 (route a value to the right layer).
2. ~~**Elevation/shadow tokens**~~ — DONE as **Lesson 03** (`0003-elevation-shadow-tokens.html`):
   framing lesson on why shadows break the color cascade + the open design decision. See learning
   record `0002-elevation-tokens-deferred.md` for the proposed wiring. The actual token *work* is
   still pending (issue #5 follow-up).
3. **Live trace in the running app** — add a DS utility (`bg-surface-background text-global-text`)
   to the demo markup, `npm run dev`, toggle `class="dark"` on `<html>`. Bridges model → reality.
4. **Implement** the elevation tokens (turn record 0002's recommendation into a real patch) —
   crosses from learning into work; likely `do-work-from-issue`.

## Mission "definition of done" coverage

- #1 three consumers + direction — L01 ✓
- #2 why `--spacing-30` is a bug — L01 ✓, reinforced L02 ✓
- #3 why dark mode is free — L01 ✓
- #4 predict the CSS the bridge emits — L02 ✓ (quiz)
- #5 route a new style need to the right layer — L02 ✓ (decision tree + audits)

All five introduced; not yet confirmed *mastered* (no live recall from learner yet).

## Open questions for the learner

- Did the CSS-variable cascade feel obvious or did it need unpacking? (decides whether #1 above
  needs a `var()` prerequisite first)
