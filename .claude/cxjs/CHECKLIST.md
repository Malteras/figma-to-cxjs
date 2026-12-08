# CHECKLIST — the questions the machine cannot answer

**Run `npm run check` first.** It reads the whole diff, lints every changed file and runs the
TypeScript compiler over the project, and prints one line per rule — `PASS` / `WARN` / `FAIL`,
each with the `file:line` it fired on. Fix every `FAIL` before you read further; the same rules
also run the moment you save a file, through the hook in `.claude/settings.json`, so most of
them have already been answered by the time you get here.

Then answer the seventeen lines below against the diff, yes or no. A "yes" has one action; do it,
then say in the report that you did. **Report what was checked and what was found — do not fix
silently.** If the change spans more than a couple of files, hand this file and the diff to a
fresh subagent that did not write the code.

Five of the seventeen are verdicts on what the checker already flagged: it prints those as `WARN`
because it can only name candidates, and only a person can say which candidate is real. A
warning never changes the exit code — so a warning nobody reads is a rule nobody follows.

Items 3, 5–12, 14–19, 21 and 23 are **not missing** — they are automated, and each still
answers to its own number: eslint (`eslint.config.mjs`) covers 3, 5–12, 14–17; stylelint
(`stylelint.config.mjs`) covers 18, 19 and 23; a text scan in `tools/check/rules/scan.mjs`
covers 21. `npm run check` reports every hit under `checklist-<number>`, so a line here and a
line in the output are the same line. The numbering never gets tightened up — past PRs and the
post-mortem cite these by number, and renumbering silently redirects every one of those.

**That is the standing rule: a line that becomes automatable moves into the machine rather
than accumulating here.** A list longer than a page stops being read as a list and starts being
skimmed, which is how a safety list quietly becomes decoration. So when you add a rule, ask
whether a lint rule can hold it; if it can, write the rule, give it the next number, and leave
this page alone.

The rules themselves, and why they exist, are in the topic files behind
[`INDEX.md`](INDEX.md). This page only catches.

## Per changed `.tsx`

1. **Any prop whose value is the component's declared default?** → delete the prop. Open the
   props interface and read the default; do not infer it from the value. Never delete a
   `false` from a prop cx defaults to **true** (`matchWidth={false}`, `pad={false}`).
2. **The checker warned `checklist-2` on a container holding exactly one child — is the wrapper
   really redundant?** → if the child can carry the class or the `visible` the wrapper is
   carrying, delete the wrapper. The child can, unless: the wrapper holds a **class** and the
   child is `Repeater` / `PureContainer` / `DataProxy` / `Restate` / `ContentPlaceholder` (no
   DOM element) or a functional component with no `className` prop. `visible` is inherited by
   everything — nothing needs a wrapper merely to be hidden.
4. **The checker warned `checklist-4` on a `flex-none` / `flex-1` / `shrink-0` — is that
   parent still a flex container?** → if it is not, delete the utility. The rule reads one file
   and cannot see a parent whose layout comes from a class defined in SCSS, so it only lists
   candidates. (An empty `<div class="flex-1 ml-auto" />` between siblings is a spacer, not a
   wrapper — leave it.)
13. **Does the diff add a comment that does anything other than mark a deliberate departure
    from the Figma design, or something a reader would otherwise "fix" (a cx workaround, a
    load-bearing default)?** → delete it, or cut it to one or two lines saying what and why.
    No JSDoc by default, no headings inside comments, no restating the code. (Until
    2026-12 this line asked for JSDoc on every export, and the checker warned under
    `checklist-13`; that rule is retired and the number now means this.)

29. **The checker warned `checklist-29` on a hole name claimed twice in one file — are those
    two claims really siblings?** → if they are, only the last one appears: tag ONE piece and
    do the choosing inside it, with a `PureContainer` holding the alternatives. Claims in
    mutually exclusive branches are legitimate — `components/section` writes
    `putInto="header"` once per layout variant — and the rule cannot see the difference.
31. **Close-only buttons use `dismiss`, not a controller call.** A button whose handler would
    only close the window it sits in (Cancel, Close) → replace the `onClick` with `dismiss`,
    and delete the controller method if setting the visible flag to `false` was all it did
    ([`controllers.md`](controllers.md), *Close-Only Buttons Use `dismiss`*).
32. **Does a new modal have its own controller although its logic is really the page's?**
    → move the methods onto the opener's controller and drop the modal's. Only a modal with
    a lot of logic of its own gets a folder and a controller, preferably as a Promise window
    ([`structure.md`](structure.md#where-a-modals-controller-lives)).

## Per changed `.scss`

20. **The checker warned `checklist-20` on a selector it found no reference to — is that class
    really dead?** → delete the rule if it is. The lookup is fuzzy by nature: a class assembled
    at runtime, or one written across a template, is live and still gets flagged.
22. **Is a `--cx-theme-*` variable already covering the slot you wrote CSS for?** → map it in
    `themePreset` (`src/index.tsx`) and delete the CSS.
24. **The checker warned `checklist-24` on a declaration in a mod that repeats its base — is
    the repeat load-bearing?** → delete it if it is not; a mod holds only what differs. A
    restated value that guards against a cx default leaking in is deliberate — keep it and say
    why.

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
30. **Was every bit of shape — which corners round, which sides get a border, gaps, how
    siblings compose, which node owns which elevation — pulled from `get_design_context` on
    the actual variant?** → pull it. A token value never says which corner or side it binds
    to, and `get_variable_defs` reports a node's whole subtree, so neither a value bag nor a
    small render can answer this. Two shipped components were wrong on exactly this
    (`figma-migration-pitfalls.md` P9, P11).
33. **Did any value the frame shows as content (a field value, a row, a name, a date, a
    count) land in a controller, `model.ts` or component — or does anything the frame
    draws open start open?** → remove it: real data comes from what opens the screen or
    from `src/app/data/`, and the overlay starts closed with its flag unset
    ([`../figma-to-cxjs-mapping.md`](../figma-to-cxjs-mapping.md) §7).
34. **Was any store or field name made up from a label when the record already has a
    type?** → use the type's field names. With no type yet, camelCase the label and add
    `// TODO: align with the API type` ([`bindings.md`](bindings.md) §2.1).
