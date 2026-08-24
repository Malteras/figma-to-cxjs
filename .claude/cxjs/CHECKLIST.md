# CHECKLIST — run this against the diff before saying "done"

Answer every line yes or no by looking at the diff. A "yes" has one action; do it, then say
in the report that you did. **Report what was checked and what was found — do not fix
silently.** If the change spans more than a couple of files, hand this file and the diff to a
fresh subagent that did not write the code.

The rules themselves, and why they exist, are in the topic files behind
[`INDEX.md`](INDEX.md). This page only catches.

```bash
git diff --name-only                                  # what this run covers
TSX=$(git diff --name-only --diff-filter=d -- '*.tsx')
TS=$(git diff --name-only --diff-filter=d -- '*.ts' '*.tsx')
SCSS=$(git diff --name-only --diff-filter=d -- '*.scss')
```

Skip a section whose list came back empty — `grep` with no file argument waits on stdin.

`npm run check` also runs the TypeScript compiler over the **whole project**, not just the
changed files — a change in one file breaks the types in another, and that other file is
usually not in the diff. Its line reads `PASS  typecheck  N files`, and a type error fails
the run.

Those same rules also run **as you edit**: a hook in `.claude/settings.json` checks every
`.tsx` / `.ts` / `.scss` file the moment it is written and hands anything it finds straight
back, so most of this list has already been answered by the time you get here. It never
refuses an edit — a finding is something to answer, not a wall. The cross-file rules and the
typecheck sit that pass out; they need the whole diff, so `npm run check` is still the run
that covers them.

Items 5–12, 14–17, 18–19 and 23 run mechanically: `npm run check` lints the changed files
— `.ts`/`.tsx` through eslint (`eslint.config.mjs`), `.scss` through stylelint
(`stylelint.config.mjs`) — and reports each hit under its item number here. The greps on
those items are the manual fallback for when the command cannot run, not the primary check.

## Per changed `.tsx`

1. **Any prop whose value is the component's declared default?** → delete the prop. Open the
   props interface and read the default; do not infer it from the value. Never delete a
   `false` from a prop cx defaults to **true** (`matchWidth={false}`, `pad={false}`).
2. **Any container holding exactly ONE child?** → if the child can carry the class or the
   `visible` the wrapper is carrying, delete the wrapper. The child can, unless: the wrapper
   holds a **class** and the child is `Repeater` / `PureContainer` / `DataProxy` / `Restate` /
   `ContentPlaceholder` (no DOM element) or a functional component with no `className` prop.
   `visible` is inherited by everything — nothing needs a wrapper merely to be hidden.
   `grep -n '<PureContainer\|<Restate\|<DataProxy\|<div class' $TSX`
3. **Any class string written 3+ times in one file?** → move it into the component that owns
   those elements.
   `grep -oh 'class\(Name\)\?="[^"]*"' $TSX | sort | uniq -c | sort -rn | awk '$1>=3'`
4. **Any `flex-none` / `flex-1` / `shrink-0` whose parent is no longer a flex container?** →
   delete it. (An empty `<div class="flex-1 ml-auto" />` between siblings is a spacer, not a
   wrapper — leave it.)
5. **`npm run check`** → the output must read **`PASS  checklist-5  N files`**. `SKIP`, or
   "no changed files to check", means the rule examined nothing — that is *not yet checked*,
   so widen the range or name the files: `npm run check -- <path> …`. The command catches
   spellings a grep misses: a space around the `=`, a prop whose `=` sits on the next line,
   and an attribute with a dash of its own (`aria-label-bind`).
   Else use a typed accessor chain (`text={$m.field}`), `tpl()` / `format()` for templating,
   `expr()` / `computable()` otherwise. The string object form `{{ bind: … }}` is for
   runtime-only vars only — a `Repeater`'s `$index` and the like — not the general fix; see
   `bindings.md`.
   The rule reads the syntax tree via eslint, so a comment or a string that merely mentions
   one of these props no longer trips it — a hit is a real attribute.
   Manual fallback: `grep -n -e '-expr=' -e '-bind=' -e '-tpl=' $TSX`.
6. `grep -n '<button' $TSX` → **0 hits.** Else `Button` or `<div onClick>`.
7. `grep -nF '&& <' $TSX` → **0 hits.** Else the `visible` prop.
8. `grep -n '<cx>' $TSX` → **0 hits.**
9. `grep -n -e 'style=' -e 'styles=' $TSX` → **0 hits.** Only exception: a runtime-resolved
   `backgroundImage`.
10. `grep -n -e 'window.store' -e 'bind("' $TSX` → **0 hits.** Else a typed `$m` accessor
    chain.
11. `grep -nF '!!' $TSX` → **0 hits** on an accessor chain. Else `truthy(...)`.
12. **Any accessor chain or `expr(...)` assigned to a local variable?** → inline it on the
    prop. `grep -n -e '= expr(' -e '= \$m\.' $TSX`
13. **Any component or exported symbol created or refactored here without JSDoc?** → write it.

## Per changed `.ts` / `.tsx`

14. `grep -n 'import type' $TS` → **0 hits.**
15. `grep -n '    private ' $TS` → **0 hits** in a Controller class.
16. `grep -n '\.then(' $TS` → **0 hits** in `onInit`. Else an `async` method with `await`.
17. **Any `let` never reassigned?** → `const`.

## Per changed `.scss`

18. `sed 's://.*::' $SCSS | grep -nE '[0-9]+px|#[0-9a-fA-F]{3,8}'` → **0 hits.** Else a design
    token.
19. `sed 's://.*::' $SCSS | grep -nE '[0-9]+\.[0-9]{3,}rem'` → **0 hits.** Round it to at most
    two decimals and report the difference to the designer.
20. **Every selector here referenced from a `.tsx`?** → delete the rule that is not.
    `grep -nE '^\s*[.&][a-z0-9_&.-]*' $SCSS` lists them; grep each class name under `src/`.
21. `grep -rn -e 'cxb-' -e 'cxe-' src/theme/maps/ | grep -vE ':[0-9]+:\s*//'` → **0 hits.**
    Move those selectors to `src/theme/overrides/`.
22. **Is a `--cx-theme-*` variable already covering the slot you wrote CSS for?** → map it in
    `themePreset` (`src/index.tsx`) and delete the CSS.
23. **Any block name with a dash, element class missing `<block>_`, or mod/state class not
    combined with its block?** → rename it.
24. **Any declaration inside a mod/state/child rule identical to its base?** → delete it; a mod
    holds only what differs.

## Any interactive component

25. **Are default, hover and focus all styled?** → if the Figma node omits hover or focus,
    apply the a11y default (`--cx-theme-focus-box-shadow`), say so to the user in the report,
    and route the gap to Marko Sikirica.
26. **Every property the DS does not show, set to its no-op — per state AND per mod?**
    (`border-color: transparent`, `box-shadow: none`, `top: 0`.) → set it. Never a
    semi-transparent fill colour as a border colour.

## Anything read out of Figma

27. **Was every value read off the rendered node, per variant — not off the token's name?** →
    re-read the node.
28. **Has the live result been diffed against the Figma render?** → do it before saying done.
