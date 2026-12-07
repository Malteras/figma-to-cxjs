# Mechanical rule enforcement — make the checks run instead of being read

## Problem Statement

The rules in this repo are good and I still break them. Issue #52 is the worked example: I
wrote a page, read the conventions, ran the post-edit check, and shipped four violations —
a prop restating its own default, two wrappers around a single child each, and the same
class string written out four times. When the user asked me to look at the same file cold a
few minutes later, I found all four in one pass. Same rules, same file, same model. The
only thing that changed was that I was no longer the author.

Issue #60 (slices #61–#67, all merged) attacked that. It split one 2,036-line conventions
file into seven topic files behind a router keyed on the file you are about to write, added
`.claude/cxjs/CHECKLIST.md`, and rewrote the post-edit step in `CLAUDE.md` so it names the
checklist, requires a report, and offers a fresh reviewer on big changes.

That fixed the half of the problem where **there was nothing concrete to check against**.
It did not touch the other half: **whether the check actually happens.** Everything #60
produced is still an instruction, read by the same agent that just demonstrated it will
skip instructions when absorbed in the interesting part of a task. Three measurements make
the gap concrete:

- The written rule surface is **7,620 lines across 13 files**. #60 deleted a 2,036-line
  file and the total went *up*, not down — the rules were redistributed, not reduced.
- `.claude/figma-to-cxjs-mapping.md` is **3,624 lines, of which ~2,950 are §8**, a
  per-component history of what was decided for Button, Accordion, Tabbar and the rest.
  `CLAUDE.md` tells me to read that file before mapping anything, so the file I am told to
  read first is **81% archive**.
- **Nothing in the repo enforces anything.** There is no eslint, no stylelint, no
  formatter, no git hook, no test framework. `npx tsc --noEmit` is the only automated
  signal and it is not green, so it gets waved past as "pre-existing".

The result is that a rule's chance of being followed depends on whether I happen to be
paying attention to the boring half of a task at the right moment. The post-mortem
(`docs/agents/spec-following-failures.md`) says this outright: *"I did not miss these
because I didn't know the rules."*

## Solution

Convert every rule that can be decided by a machine into a machine that decides it, and
shrink the by-hand list down to the rules that genuinely need judgment.

Four moving parts, in the order they earn their keep:

1. **`npm run check`** — one command that takes the current `git diff`, runs every
   mechanical rule against the changed files, and prints pass or fail per rule with the
   offending `file:line`. "Did you run the checklist" becomes output I paste, not a claim I
   make.
2. **eslint + stylelint underneath it** — the rules that are really about code shape
   (a `-bind=` suffix prop, a raw `<button>`, `&&` inside markup, a hardcoded hex in SCSS)
   are expressed as lint rules rather than greps, because a lint rule reads the syntax tree
   and a grep reads text.
3. **A Claude Code hook** that runs the checker after I edit a `.tsx` / `.ts` / `.scss`
   file and hands me the result. It reports, it does not block — so a false positive or a
   half-finished refactor cannot wedge the session, but a violation cannot pass unseen
   either.
4. **Three document changes that make the remaining human checks readable**: move the
   2,950-line findings archive out of the doc I read before mapping; strip the automated
   lines out of `CHECKLIST.md` so what is left is short enough to actually answer; and add
   a closing rule to `CLAUDE.md` that every acceptance criterion in a ticket gets answered
   with evidence, not with the word "done".

Then audit the three failure logs and mark, entry by entry, which recorded failure now has
a machine behind it and which is still resting on my attention. The ones with nothing
behind them are the ones that will recur, and it is better to know which those are than to
assume the checklist covered them.

**Measured payoff.** Of `CHECKLIST.md`'s 28 numbered lines, **17 are fully automatable**,
**5 are partly automatable** (a script can locate the candidates, a person decides), and
**6 need judgment outright**. The list I have to answer by hand drops from 28 to 6 hard
questions plus 5 assisted ones.

## User Stories

1. As the developer, I want one command that checks a diff against every mechanical
   convention, so that I can see the result myself instead of trusting Claude's claim that
   it looked.
2. As the developer, I want that command to exit non-zero on a violation, so that it can
   gate a commit or a CI run later without being rewritten.
3. As Claude, I want the mechanical rules to be executed rather than remembered, so that my
   attention is spent on the rules that actually need it.
4. As Claude, I want the checker to name the rule and the `file:line` it fired on, so that
   my post-edit report is evidence rather than a summary.
5. As the developer, I want a violation surfaced the moment Claude edits a file, so that it
   is fixed while the change is still in Claude's head rather than at the end of a session.
6. As the developer, I want the automatic check to tell Claude rather than block the edit,
   so that a false positive costs a moment's reading and not a wedged session.
7. As the developer, I want lint rules for the patterns that are unambiguously wrong in this
   project (suffix props, raw `<button>`, `import type`, `&&` in markup, `window.store`,
   inline `style`), so that they can never ship regardless of who is paying attention.
8. As the developer, I want SCSS checked for hardcoded pixels and hex colours, so that the
   design-token discipline holds without a manual read of every stylesheet.
9. As the developer, I want the checker and the lint rules to have their own tests against
   deliberately-broken sample files, so that a rule cannot quietly stop matching anything.
10. As Claude, I want `CHECKLIST.md` to contain only the questions a machine cannot answer,
    so that a short list gets read carefully instead of a long list getting skimmed.
11. As Claude, I want the Figma mapping rules separated from the per-component findings
    archive, so that "read this before mapping" means a few hundred lines about how to map
    rather than three thousand lines that are mostly history.
12. As the developer, I want the per-component findings still reachable by component name,
    so that splitting the archive out loses none of the accumulated decisions.
13. As Claude, I want to close every ticket by restating each acceptance criterion and
    answering it with command output or a `file:line`, so that "done" is demonstrated
    rather than asserted.
14. As the developer, I want a green `tsc` before anything gates on it, so that the
    typecheck stops being noise that gets waved past as pre-existing.
15. As the developer, I want each entry in the three failure logs marked with what now
    catches it, so that I can see which past failures are genuinely prevented and which are
    still only written down.
16. As the developer, I want the failures that no machine can catch identified as such, so
    that we stop assuming a checklist line covers something it cannot.
17. As a future contributor, I want one obvious command to verify a change against this
    project's conventions, so that the rules are discoverable without reading 7,620 lines.

## Implementation Decisions

### The gate is one deep module with one entry point

A single checker takes **the list of changed files** and returns **findings** — each a rule
identifier, a file, a line, and a message. Everything else is a caller: `npm run check`
prints them and sets the exit code; the hook prints them for one file; a future CI job or
commit hook can use the same function. Behind that interface it may shell out to eslint,
to stylelint, to `tsc`, or to a grep, and callers do not know or care which.

This is deliberately one seam rather than several. The rules are going to churn — lines
will move from "grep" to "lint rule" as the lint config grows, and from "human" to
"machine" as we find ways to express them. None of that churn should reach the callers.

### Which rules go where

The 28 checklist lines were classified by hand against the current file:

**Fully automatable (17)** — repeated class strings; suffix props (`-expr`/`-bind`/`-tpl`);
raw `<button>`; `&&` inside markup; the `<cx>` wrapper; inline `style`/`styles`;
`window.store` and raw string bindings; `!!` on an accessor chain; an `expr(...)` or
accessor hoisted into a variable; `import type`; `private` on a Controller method;
`.then()` inside `onInit`; a `let` that is never reassigned; hardcoded px or hex in SCSS;
a rem value with three or more decimals; a `.cxb-`/`.cxe-` selector inside `theme/maps/`;
and the CSS naming convention.

**Partly automatable (4)** — a container holding exactly one child, a stranded flex-child
class, a CSS rule with no reference in any `.tsx`, and a declaration in a mod that repeats
its base. (A fifth, a missing JSDoc on something created in this diff, was retired in
2026-12 when the project dropped "always add JSDoc"; its line 13 now asks a judgment
question about comments instead, listed below.) A machine can list the candidates; the
verdict needs a person or a read of another file.

**Judgment only (7)** — a prop whose value equals its *declared* default; whether a new
comment does anything but mark a deliberate departure from the design (added 2026-12);
whether a `--cx-theme-*` variable already covers the slot; and the four Figma ones (default/hover/focus
coverage, omitted properties set to their no-op, values read off the render rather than the
token name, and the live-vs-Figma diff).

Two stock eslint rules cover checklist lines directly and should be used rather than
reimplemented: `prefer-const` for the unreassigned `let`, and
`@typescript-eslint/consistent-type-imports` set to prefer no type imports for the
`import type` ban.

### `CHECKLIST.md` keeps only what a person must answer

Once a line is automated it leaves the human list and lives in the checker, identified by
the same number so the history stays traceable. `CHECKLIST.md` opens with a single
instruction to run the command, then lists the 6 judgment questions and the 5 assisted
ones. This is also the fix for checklist rot: a list that grows past a page stops being
read as a list, and the only way to keep it short while the rules grow is to keep moving
lines into the machine.

### The hook reports, it never blocks

It fires after an edit to a `.tsx`, `.ts` or `.scss` file, runs the checker against that
one file, and feeds any findings back to me as something I must respond to. It does not
refuse the edit. Blocking was considered and rejected — see below.

### Green typecheck lands first, as its own slice

`npx tsc --noEmit` currently reports 65 errors. **57 of them are inside `node_modules`**
(Vite's own type definitions, cx's source, sass's legacy typings) and disappear with
`skipLibCheck` in `tsconfig.json`, which the config does not currently set. **8 are ours**,
spread across 5 files: two each in `src/index.tsx`, `src/showcase/entries/menu.tsx` and
`src/showcase/entries/checkbox.tsx`, one each in `src/showcase/entries/toast.tsx` and
`src/showcase/entries/dropdown.tsx`. That work is a separate ticket that must merge before
the checker takes a dependency on the typecheck, so the cleanup is not entangled with the
tooling.

The current `tsconfig.json` sets only five compiler options and declares no `include` or
`exclude`. Anything beyond `skipLibCheck` — `strict`, for instance — is out of scope here.

### The findings archive moves out of the mapping doc

`.claude/figma-to-cxjs-mapping.md` §8 ("Findings log (per component, as mapped)") is
roughly 2,950 of the file's 3,624 lines. It moves wholesale to its own file, and §8 becomes
a short pointer explaining what is in it and when to open it: when working on a component
that already has an entry. The rules — the workflow, the four mapping kinds, the seed
table, variants to mods, mod collisions, the SCSS map-merge, the subset audit — stay
exactly where they are. `CLAUDE.md` and `.claude/cxjs/INDEX.md` both point at the mapping
doc and get updated to say which of the two files answers which question.

No content is rewritten in the move. This is the same shape as the #60 split and the same
acceptance test applies: account for every heading, state the line-count delta, and leave
no dangling link.

### Acceptance criteria get answered with evidence, in this repo only

A closing rule in `CLAUDE.md`: before a ticket is called done, restate each acceptance
criterion from the issue verbatim and answer it with command output or a `file:line` —
never with the word "done" alone. The `github-67` pull request did this by hand and it is
the only reason its audit is worth reading; the point is to make it standard rather than
incidental.

This is deliberately a repo rule and not a change to the personal `do-work-from-issue`
skill, so it changes nothing on other projects.

### The failure logs get a coverage column

Three documents record what has already gone wrong: `docs/agents/spec-following-failures.md`
(the #52 post-mortem), `.claude/components-in-context.md` (rules R1–R6 plus an open findings
list, learned from watching components fail together in a real page), and
`.claude/figma-migration-pitfalls.md` (P1–P11, learned pulling values out of Figma). Every
entry gets marked with what catches it now: a checker rule, a lint rule, a checklist
question, or nothing. Where an uncovered entry turns out to be mechanizable, it becomes a
new rule. Where it is not — most of the Figma ones are about reading a render correctly,
which no static check can do — it is marked as resting on attention, and that is the honest
state rather than a gap hidden behind an assumption.

## Rejected Alternatives

- **Shortening the rule documents.** Rejected in the #52 post-mortem and still rejected:
  the prose explaining *why* a rule exists is what makes the decisions stick, and this repo
  hangs together because of it. The fix is to make the rules checkable, not shorter. Moving
  the findings archive is not a counterexample — nothing is being cut, an archive is being
  filed where archives go.
- **Linting which package a shared name is imported from.** Explicitly rejected in the
  post-mortem: 18 names are exported from both `cx/ui` and `cx/widgets`, both spellings are
  correct, and the repo uses one 27 times and the other 12. A rule "fixing" this would
  churn 27 files for nothing. That temptation is exactly what produced the one withdrawn
  finding in the #52 review.
- **A hook that blocks the edit.** Strongest possible enforcement, rejected as too brittle:
  a false positive or a legitimately half-finished refactor would wedge the session, and
  untangling that costs more than the violations it would catch.
- **No hook, just the npm script.** Rejected: it puts the mechanical rules back behind my
  remembering to run something, which is the failure being fixed.
- **Trusting the grep commands without tests.** Rejected: a typo in a pattern makes a rule
  match nothing and pass forever, and that failure is completely silent — the worst
  possible shape for a check.
- **Editing the personal `do-work-from-issue` skill.** Rejected for now: it changes
  behaviour on repositories we have not looked at. Kept as a possible follow-up the user
  approves separately.
- **Automatically spawning a review subagent on every multi-file change.** Decided against
  earlier in this session and already shipped as `da8755a` on the `#67` branch: the rule now
  offers the review and waits, and never spawns an agent unasked.
- **Pixel-diffing rendered output against Figma.** Long-standing rejection in the mapping
  doc — chasing pixel equality pushes toward off-grid hacks that defeat the token
  discipline. It stays rejected; the Figma checks stay human.

## Testing Decisions

**A good test here checks that a deliberately-broken file is caught, not that the checker
is built a particular way.** Each rule gets at least one sample file that violates it and
one that does not, and the test asserts the rule fires on the first and stays quiet on the
second. Testing the negative case is the whole point: the failure mode we are guarding
against is a rule that silently matches nothing.

**Framework: vitest**, added as a dev dependency. The repo currently has no test framework
and no tests, so this establishes both — there is no prior art in this codebase to follow.
The `package.json` scripts today are `dev`, `build` and `preview` only; a `test` script
joins them alongside `check`.

**What gets tested:** the checker's file-list-in, findings-out function — one seam, driven
by fixture paths. Custom lint rules, if any turn out to need writing rather than
configuring, are tested through eslint's own `RuleTester` instead, which is the idiomatic
seam for a rule and avoids standing up a whole eslint run per assertion.

**What does not get tested:** the document moves. Their acceptance test is the same audit
#60 used — every heading accounted for, line-count delta stated and attributed, no dangling
links — which is a review step, not a unit test.

## Open Questions

- **Can stylelint express the CSS naming convention and the "a mod holds only what differs"
  rule off the shelf?** The naming rule (lowercase block, `block_element`, mods before the
  block, states after) may fit a `selector-class-pattern` regular expression; the
  duplicate-declaration-in-a-mod rule almost certainly needs a custom plugin. If a custom
  plugin is the only route, that rule may be better left as an assisted human line for now.
- **Are the 8 remaining type errors ours or the cx type definitions'?** At least one — a
  keyboard event handler on `Toast` — reads like a mismatch in cx's own declared types
  rather than a mistake in our code. The fix may be a cast with a comment rather than a
  code change, and that is a judgment call for the typecheck ticket.
- **Does the checker run against the whole diff or against a single file when the hook
  calls it?** Per-file is faster and matches how the hook fires; whole-diff catches the
  cross-file rules (a CSS class with no reference anywhere in `src/`). Likely both, with the
  cross-file rules only running in the whole-diff mode.

## Out of Scope

- Rewriting or re-deciding any convention. This is about enforcing the rules as written.
- The rules half of `.claude/figma-to-cxjs-mapping.md` — only §8 moves.
- Turning on `strict` mode or any TypeScript setting beyond `skipLibCheck`.
- Any change to `~/.claude/skills/`, including `do-work-from-issue`.
- CI. The checker must exit non-zero so a CI job *could* call it later, but wiring one up is
  not part of this.
- A formatter. Prettier is absent and stays absent; formatting is not among the rules being
  broken.
- Automating the Figma checks. Reading a rendered node correctly is not something a static
  check can do, and pretending otherwise is worse than leaving it human.

## Further Notes

The honest frame, stated so it survives into the tickets: **#60 fixed the "there was
nothing to check against" half of the #52 failure. This spec is the other half.** Items 1
and 2 — the executable checker and the lint layer with its hook — are the only parts that
do not depend on my attention. Items 3 through 5 make the remaining human checks small
enough to be plausible, which is worth doing, but they are still instructions to a reader.

That distinction should survive prioritisation. If only one thing gets built, it is the
checker.
