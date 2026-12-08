# CLAUDE.md

> **PARTIAL DRAFT** — the **CxJS conventions** in `.claude/cxjs/`
> have been re-validated rule-by-rule against CxJS v26.4.0 (issue #4, done). The
> **CSS conventions** remain a draft **pending design-token finalization from
> Figma** (see issue #5) — treat those as a starting point, not settled law,
> until that phase lands.

This is a **component sandbox / generator**: Figma frames from the Telco Design
System go in, convention-compliant CxJS (`index.tsx` / `index.scss` / `model.ts`)
comes out. It is not a product app — there is no backend, API layer, or routing
as a product surface.

## Drill Through the DS — Inspect, Never Assume (HARD RULE)

**Before designing or implementing ANY DS component, drill through the Figma DS
file and inspect the actual component node. Do not stop at the page list, and do
NOT trust the mapping table / docs / memory as a substitute for the real node.**

- Telco DS file: `YNlF4oqlgUjnRPRW7AWVZg` (the Button component set lives at
  node `24:19` → frame `28:5`). It is the SAME file as the tokens — components
  and variables are both in there. "Only a Colors page showed up" means **keep
  drilling** (`get_metadata` on the node id, then child nodes), not "give up."
- Use the MCP read tools to walk nodes: `get_metadata` (structure) →
  `get_design_context` / `get_variable_defs` / `get_screenshot` on the component
  node. Read-only always (see memory `never-modify-figma`).
- The actual variant set is whatever the **node** says — not what a doc claims.
  (Real example: the docs listed Button mods `Hollow`/`Outline`; the node shows
  the real set is `Primary` / `Neutral` / `Subtle` / `Danger` / `Link Button`.
  The docs were wrong; the node is truth.)
- If a doc/mapping-table entry contradicts the node, **the node wins** — fix the
  doc.

**Layout URL → resolve every instance back to its DS component node.** When the
user sends a Figma **layout** URL, the Telco DS is connected to it (its component
instances are instances of DS master components). For each DS component you find
in the layout (e.g. a `Button` instance), do NOT design from the layout instance
alone — **go to the design system, find that component's master node, and inspect
it there** (`get_metadata` → `get_design_context` / `get_variable_defs` on the DS
component node) to get the full variant set + bound tokens. The layout shows
*which* component and *which* variant is used; the DS node is the source of truth
for *what the component is*.

**Mod collision → ALWAYS prompt, never decide silently.** When a DS variant
resembles a `mod` CxJS already ships (e.g. DS Button `Error`/`Danger` vs cx
`mod="danger"`), stop and ask the user whether to **map/override the existing
CxJS mod** or **create a new mod via the SCSS map-merge**. Only proceed after they
pick. Full rule + the worked Button example live in the mapping doc below.

## Figma → CxJS Mapping

**The full mapping workflow — which DS node becomes which widget, DS variants →
CxJS `mod`s, the mod-collision prompt rule, the SCSS map-merge mechanism, the
**DS-subset / cx-default-superset audit** (§6 — a DS frame defines only a *subset*
of a widget's styling; cx ships a *superset*, so you must audit & strip the extras
cx adds: motion, press shifts, stray tints — keeping plumbing, a11y, **and the
interactive states**. ⚠️ **hover + focus are always covered** (a11y focus ring +
neutral hover) even when Figma omits them, and when Figma omits them you must NOTIFY
the user + route the gap to the designer — see the mandatory-states HARD RULE (P6) in
the pitfalls doc below) — is in
[.claude/figma-to-cxjs-mapping.md](.claude/figma-to-cxjs-mapping.md).** Read it
before mapping any DS component. That file now **opens** with the entry-point
workflow (layout frame in, CxJS out): widget-first decomposition, identifying a node
by the seed mapping table rather than its design name, the catalog protocol and
no-rebuild guard, and the acceptance bar. It used to live in the long CxJS conventions
file, which has since been split up and deleted — the mapping doc is the only place to
read about mapping now.

**The per-component findings log lives in its own file —
[.claude/figma-component-findings.md](.claude/figma-component-findings.md).** Two files,
two jobs: the mapping doc is the **rulebook**, read before mapping *any* DS component; the
findings file is the **logbook**, one entry per component already mapped (`Button`,
`Accordion`, `Tabbar`, `App Layout` and 31 more), recording what that component's real
Figma node said and what was decided about it. Open the logbook when the component you are
about to touch already has an entry there — the decision is made, and re-deciding it is a
regression — and append a new entry there once you have mapped something new.

**Also read [.claude/figma-migration-pitfalls.md](.claude/figma-migration-pitfalls.md)**
— concrete migration mistakes already made (e.g. trusting a token NAME over the
rendered node, mapping a per-state color wrong). The render is truth, not the token
name; tokens give VALUES, not element/state bindings. Diff your live result against
the Figma render before declaring done.

## Building Real Pages (the app surface)

The catalog proves components one at a time. `src/app/` is the second surface,
where the Figma **page** frames get built out of those components with mock data.

**There is a live, clickable prototype of these pages** —
[Telco DS prototype](https://www.figma.com/proto/YNlF4oqlgUjnRPRW7AWVZg/Telco-Design-System?node-id=2391-6476&t=td7Se87OHdpsYFNQ-0&scaling=contain&content-scaling=fixed&page-id=0%3A1)
(it opens on Service Orders; every frame on the Examples page `0:1` is reachable from
it). Use it for the questions a static node cannot answer: **what a click actually
does**, which frame follows which, which overlays open from where, what the real
navigation flow is. When a spec asks "what happens on row click" or "is this a tab or a
route", the prototype is the answer — check it before asking the user or guessing. It
does **not** replace node inspection: the DS master node is still the source of truth
for a component's variants and bound tokens.

**Before starting any page ticket, read
[.claude/components-in-context.md](.claude/components-in-context.md)** — the rules
QA has already extracted from watching these components fail *together* in a real
page, plus the open findings list. Repeating one of those rules is a regression,
not a discovery. That file is also where QA findings from a page session get
logged: page bugs are fixed on the same branch, component bugs additionally get a
GitHub issue against the component.

**The 18 past failures that nothing will catch again are listed in
[docs/agents/resting-on-attention.md](docs/agents/resting-on-attention.md).** Three files
record what has already gone wrong here — that one, the Figma pitfalls, and the #52
post-mortem in `docs/agents/spec-following-failures.md` — and every entry in all three now
says what catches it now: a lint rule, a checker rule, a checklist question, or nothing. The
"nothing" ones are gathered in that one page, because #52 happened by *assuming* a failure was
covered by a checklist that had never mentioned it. Read it as the list of mistakes you can
still make, and when you record a new failure in any of the three, mark it the same way.

> **🛑 MANDATORY INTERACTIVE STATES (pitfalls P6).** Every interactive component MUST
> ship **default + hover + focus**, even if the Figma node omits them (many Telco DS
> components ship only Default/Disabled). Focus is non-negotiable (a11y). When hover or
> focus is missing from the node, apply the a11y default (`focus` →
> `--cx-theme-focus-box-shadow`), **VISIBLY flag it to the user**, and route the gap to
> the UI designer **Marko Sikirica** (https://codaxy.slack.com/archives/D1NJF4TS6).
> Never silently ship a component with no hover/focus.

> **🛑 SURFACE + ELEVATION LADDERS (background tokens are DEPTH, not a palette).** The
> DS has four nesting levels — **canvas** (the page, and anything unfilled) → **surface**
> (the main pane) → **subtle** (cards / `Section`) → **overlay** (floating layers,
> **translucent** + backdrop-blur, never flattened to an opaque hex). A card ON a surface
> is `subtle`, not `surface`. `strong/background` is **not** a level — it is the
> interactive-control fill, and it only *coincides* with `subtle` in light mode. Two things
> on the SAME level are separated by **elevation**, never by a second fill or a divider
> border (the DS `Main` and `Main Header` are the same colour; only `elevation/10` vs
> `/20` tells them apart). The CSS conventions doc has the full rules **plus a
> per-component inventory of both ladders** — which component sits on which fill level
> and which shadow rung. **Consult the inventory before styling anything new**: if a
> similar component is already placed, match it instead of re-deciding by eye.

> **🛑 OMISSION ≠ NONE (the §6 hard rule, easiest to miss).** A property the DS
> does **not** show is not "nothing" — cx renders its **default** for it, and the
> base `default` (`border-color`, `border-width: 1px`, `border-style: solid`, …)
> **leaks into every state/mod** (`:hover`/`:focus`/`:active`/`[disabled]`) you
> don't override. You must reconcile what the DS **OMITS**, not just what it shows:
> explicitly set each undefined prop to its **no-op** (`border-color: transparent`,
> `box-shadow: none`, `top: 0`). The no-op is the *neutral* value, never an
> approximation — a border set to a **semi-transparent fill color stacks** over the
> same-color bg and paints a visible ring. Enumerate cx's full surface from the
> compiled `.cxb-<widget>*` CSS (incl. `state-mix` `color-mix(...)` rules and stock
> mods like `secondary`/`hollow`) and verify per state **and per mod**.

## Issue Tracker

Issues + the project board ("Figma → Claude → CxJS", GitHub Project #4) are documented
in [`docs/agents/issue-tracker.md`](docs/agents/issue-tracker.md) — read it before
creating/reading/moving tickets.

## Communication Style

- Be direct. Say the hard thing first, not last.
- Never open with praise or "great question".
- Never soften a critique — state it plainly.
- If something is wrong, say what's wrong and why.
- Concrete and specific always beats motivational.

**Plain English (hard rule).** Direct ≠ dense. Write so it reads out loud like a
person talking, not like a spec:

- Describe things by **what they look like or do**, not by their token name.
  "the grey page background with the sidebar sitting flat on it" — not
  "`canvas/background` at the root with a transparent Aside".
- Names of files, tokens, and rules are **evidence, added after** the plain
  sentence — never the sentence itself. Say the thing, then cite it in brackets.
- Never cite a doc, rule, ADR, or issue number as if the user remembers it
  ("what ADR-0001 requires"). Say what it requires, in words.
- When offering options, each one gets: what I'd actually do, then what it costs
  the user. No option is a bare file path.
- No shorthand the user hasn't used first — no "kind-3", "superset audit",
  "no-op", "map-merge" — unless it's spelled out in the same sentence.

**🛑 NO UNEXPLAINED JARGON. EVER. (the rule that keeps getting broken.)** Every
term of art gets said in ordinary words the FIRST time it appears, in the same
sentence, before anything is built on top of it. This applies to *any* specialist
vocabulary — design/branding words, Figma words, framework words, CSS words — not
just the repo's own shorthand.

- **A word being in the ticket is NOT permission to use it.** Tickets are written
  in design-and-dev dialect. If the ticket says "wordmark", "glyph", "socket",
  "token", "slot", "variant", the first mention still reads: plain description,
  then the ticket's word in brackets. Real failure: "the product wordmark" was
  used for several turns without ever saying it means **the logo in the sidebar's
  top-left corner**.
- **Never invent a compound to sound precise.** "outlined artwork", "asset
  pipeline", "elevation ladder" mean nothing to a reader. Say what the thing IS:
  "the letters are drawn shapes, not typed text, so they can't be retyped."
- **The test:** could someone who has never opened Figma and never written CSS
  read the sentence out loud and know what you mean? If not, rewrite it. Not a
  glossary at the end — rewrite the sentence.
- **When asked what a word means, that is a process failure, not a question.**
  Answer it plainly, then go back and re-say every other specialist word already
  used in that thread.

Tables and token lists are fine for **findings**. The rule applies to
explanations, questions, options, and recommendations.

## CSS Conventions

**All CSS/SCSS rules are in [.claude/css-conventions.md](.claude/css-conventions.md).**
Read that file before any CSS/SCSS work — writing styles, reviewing components, or
running audits.

Quick reference (see the file for full rules, examples, and exceptions):

- **Naming:** block names all-lowercase no dashes (`.navbar`), elements with underscore (`.navbar_item`), mods before block (`.primary.btn`), states after (`.btn.pressed`)
- **No inline styles** (`style`, `styles` props) — narrow exception for runtime-resolved `backgroundImage` only
- **No arbitrary Tailwind** when a standard class or design token exists
- **No dead CSS classes** — every SCSS rule must be referenced in JSX
- **No hardcoded px/hex in SCSS** — use design-system tokens (Tailwind v4 `@theme` utilities and SCSS `$` variables generated from Figma)
- **Any unavoidable literal size must be a number a person would choose** — a round px (`300px`) or a rem with **at most two decimals** (`18.75rem`). Never `18.6875rem`. If the exact DS value can't be written that way it is off-grid — round it and report the difference to the designer
- **Grid-aligned spacing** — no raw off-grid values; use Tailwind utilities or design tokens
- **SCSS import chain** — never import SCSS in TSX; chain through parent `index.scss` files
- **Widget theming ladder** — reconcile in order: (1) map an existing cx theme var in `themePreset` (`src/index.tsx`) — never write CSS for a slot a cx var already covers; (2) else `cx-deep-map-merge` in `theme/maps/<widget>.scss` (**maps files hold ONLY map merges**); (3) else raw CSS in `theme/overrides/<widget>.scss` (last resort). A `.cxb-*`/`.cxe-*` selector in a `maps/` file is a smell — move it to `overrides/`.

---

## CxJS & Component Conventions

**The way in is [.claude/cxjs/INDEX.md](.claude/cxjs/INDEX.md)** — look up the file you are
about to write in its first table and read what that row points at. The rules themselves are
split across seven files in that folder — `structure.md` (where a file goes), `jsx.md`
(markup), `bindings.md` (store and data flow), `api.md` (imports, shell, routing, widget
config), `controllers.md`, `typescript.md`, and `CHECKLIST.md` (the questions you answer
against a diff before calling anything done).

Quick reference (see the file INDEX.md sends you to for full rules, examples, and exceptions):

**Component structure:**
- Kebab-case folders with `index.tsx`, `index.scss`, `model.ts`
- `model.ts` owns types, interfaces, and the single `$m` accessor proxy
- Import directly from source files, never through re-export intermediaries

**Page structure (`src/app/pages/`):**
- Every page is a folder with an `index.tsx`, stubs included — so every folder under `pages/` is a screen. Once it has logic it splits three ways: `index.tsx` (markup), `controller.ts` (class + its derive functions), `model.ts` (types + its own store branch). Don't pre-create empty controller/model files
- Nothing but pages lives in `pages/` — a block several screens share goes in `src/components/`, even with no Figma node behind it
- Folders mirror the address, but only nest under a parent that is itself a screen — never create a folder with no `index.tsx`
- A changing piece of the address is a folder in square brackets named after the route param: `~/devices/:deviceId` → `pages/devices/[deviceId]/`. `routes.tsx` is still the only router — nothing parses the tree

**CxJS framework:**
- **No `<cx>` wrapper** — TS-first build (`jsxImportSource: "cx"`, no transform plugin); write `createFunctionalComponent(() => <div>…</div>)`, omit the legacy `<cx>…</cx>`
- **NEVER** use `{condition && <Component />}` — always use the `visible` prop (the `&&` form is non-reactive; accessor chains are always truthy)
- Use `createFunctionalComponent` for reusable components with props
- One `createModel` per model (alias: `createAccessorModelProxy`), exported as `$m` from `model.ts`
- Use typed accessor chains, never string paths like `bind("$page.name")`
- Prefer expression helpers (`truthy`, `isEmpty`, `equal`, `greaterThan`, …) and typed `tpl()`/`format()` over hand-written `expr(v => !!v)`
- **Omit a prop whose value is already its default** — strings and enums too, not just booleans (`<Tabbar mod="default">` when `default` is the default). The one trap: never strip a `false` from a prop cx defaults to **true** (`matchWidth={false}`, `pad={false}` are load-bearing). Read the declared default, don't guess from the value
- Bridge external data with `DataProxy`/`Restate`, access via `$m.*` inside
- Presentation components must not import parent model — receive data via props
- DataProxy does not forward DOM props — re-apply `className` etc. explicitly
- Prefer `instance.getControllerByType(Ctrl).method()` for **all** controller method calls (typed, consistent); string `onClick="method"` is valid CxJS but secondary — don't flag existing string handlers, just prefer the typed form in new code

**Forbidden patterns:**
- `window.store` access, raw `-bind` string props, aliased accessor chains
- `-expr`/`-bind`/`-tpl` suffix props — not transformed in this TS-first build (they typecheck but silently no-op); use the object form `{{ expr: "…" }}` / `{{ bind: "…" }}` for runtime-only vars
- `private` on Controller methods, `import type`, `{condition && <JSX>}`

**TypeScript style:**
- `const` for literals, `let` for computed/awaited values
- camelCase for all identifiers, ES6 shorthand properties
- `==` is fine when TS constrains both sides to same type
- **No JSDoc by default.** Write a comment only when the code deliberately departs from the
  Figma design, or does something a reader would otherwise "fix" (a cx workaround, a
  load-bearing default). One or two lines, saying what and why. No essays, no section
  headings inside comments, no restating what the code says. Code here is written and
  regenerated by Claude, so the one comment that pays for itself is the one that stops the
  next regeneration from "fixing" the code back to the design.

  ```tsx
  // ✅
  // Read-only on purpose: the name is the device page's URL, renaming breaks links.

  // ❌
  /** **Edit device** — the dialog the pencil on a row opens. ... ## The name is shown ... */
  ```

### CxJS Gotchas (easy to get wrong)

1. **`!!accessorChain` is always truthy** — accessor chains are proxy objects, `!!` checks the object (always true), not the store value. Use the `truthy($m.field)` helper to check the runtime value (fall back to `expr($m.field, v => !!v)` only for a compound predicate).
2. **DataProxy does not forward DOM props** — `DataProxy` is non-visual. After wrapping content with it, `className`/`visible`/etc. must be explicitly re-applied to the inner DOM element. Easy to silently drop props during refactors.
3. **Borrowed data lives at root level in DataProxy models** — `DataProxy data={{ details }}` maps to a root-level `details` key in the model, NOT under `$page`. Owned state goes under `$page`, borrowed data sits alongside it.
4. **Use `$m.*` inside DataProxy scope, not the raw prop** — the prop feeds `DataProxy data={{}}`, but inside that scope all JSX should use `$m.propName`, not the prop variable directly.
5. **A wrapper around ONE child is unnecessary if the child can carry the prop itself** — that is the rule; the test is a lookup. Raw elements always take `class`; a `createFunctionalComponent` takes `className` only if it declares the prop; and `visible`/`if` **are** inherited by functional components, so nothing ever needs a wrapper merely to be hidden (`<Note visible={…} />`, not a `PureContainer` around it). **Exception — the non-visual widgets:** `Repeater`, `PureContainer`, `DataProxy`, `Restate`, `ContentPlaceholder` render no DOM element, so a class has nowhere to land and the surrounding `<div>` is doing real work (for `Repeater` it is also the layout context for all the rows it produces at runtime).
6. **Spacer div (`<div class="flex-1 ml-auto" />`) is not a wrapper at all** — it wraps nothing; it absorbs space unconditionally so no sibling needs a conditional `ml-auto`. Don't flag it.
7. **Never hoist `expr()` into variables** — always keep `expr(...)` inline on the JSX prop. Assigning it to a `let` breaks CxJS reactivity.
8. **When a prop and a model accessor share a name, the prop keeps the name and the accessor comes out of the import** — that is the rule. A borrowed-data prop (`details: AccessorChain<…>`) and the model key it bridges into (`export const { $tab, details }`) are *meant* to have one name; so import only `{ $tab, ItemsTabProps }`, destructure `({ details })`, and there is exactly one `details` in the file. **Never rename the prop to dodge the clash** (`({ details: detailsProp })` leaves two near-identical names and every use needs a second look). So the shadowing you see is deliberate — don't flag it, and don't "fix" it.

---

## Post-Edit Convention Check

Before saying a change is done — every time, not only when something feels off:

1. **Run `npm run check`, then answer the seventeen lines left in
   [.claude/cxjs/CHECKLIST.md](.claude/cxjs/CHECKLIST.md) against `git diff`.** The command
   answers the mechanical lines and prints a `file:line` for each hit; the seventeen that remain
   are the ones no machine can answer, five of them verdicts on what the command flagged as a
   warning. Answer each yes or no by looking at the actual diff. Re-reading the rule files is
   not a check — it produces nothing you can be held to. Use [.claude/cxjs/INDEX.md](.claude/cxjs/INDEX.md)
   and [.claude/css-conventions.md](.claude/css-conventions.md) to look up *why* a line says
   what it says, when you need that.
2. **If the change touches more than a couple of `.tsx` / `.ts` / `.scss` files, offer to hand
   the checklist and the diff to a fresh subagent that did not write the code — and wait for
   the user to say yes.** Never spawn one unasked. An author reviewing their own work minutes
   later does not see it; that is the single biggest cause in the #52 post-mortem — the same
   agent found all four violations in one pass, once it was no longer the author. So the
   offer is not optional even though the review is: say the file count and ask. A docs-only
   change does not trigger this — the checklist has nothing to ask about a Markdown diff.
3. **Report what was checked and what was found.** Say which files the diff covered, which
   checklist lines fired, and what you did about each. Fixing without saying so is not
   allowed: a check that leaves no trace cannot be seen to have been skipped, and gives you
   no reason to be thorough. "Nothing fired" is a valid report; silence is not.

---

## Answering Acceptance Criteria

A ticket is not done when the work is done. It is done when every acceptance criterion on
the issue has been **restated verbatim** — copied off the issue, word for word, not
paraphrased into what you remember building — and **answered with evidence**: command
output, or a `file:line` a reader can open. Never the bare word "done", and never a
sentence restating the criterion as if saying it makes it true.

- **Verbatim, because a paraphrase drifts toward the work you actually did.** Rewording a
  criterion is how a criterion gets quietly narrowed to something you already satisfied.
- **Evidence, because a claim nobody can check is worth nothing.** Paste the output. If the
  criterion is about a file, cite the file and the line. If it is about a count, show the
  count.
- **A criterion you cannot meet gets said out loud, with the reason** — never dropped,
  never left unticked without comment, never answered vaguely enough to pass. Say which
  criterion, say why it cannot be met, and say what you did instead. Deciding a criterion
  is not worth meeting is the user's call, not yours.

This is the same rule as the post-edit convention check above, pointed at the issue instead
of the diff: run the thing, then report what it said.

---

## Commit Rules

When running `/commit` (or otherwise staging/committing), **NEVER revert, discard, or undo changes the user may have made.** If a tracked change looks unexpected, unrelated, or like it should be reverted, **ask the user first** whether they made it — never `git checkout`/`git restore`/`git reset` or overwrite their edits without explicit confirmation.

---

## Refactor Report Rules

**Reports must contain ONLY actionable problems.** The following must NEVER appear in a `/refactor` report:

- Categories or sections where no issues were found (do not write a heading with "no issues")
- Items you checked and dismissed (e.g., "file name matches now, no action needed")
- Items where the code already follows the rule (e.g., "all `let` usage is correct, no issues here")
- Items where an exception applies (e.g., "this falls under the exception, no action needed")
- The phrases "no action needed", "no issues here", "this is resolved", "this is acceptable"

If a category has zero issues, **omit the entire category**. The user reads every line — non-issues waste time and clutter the report.
