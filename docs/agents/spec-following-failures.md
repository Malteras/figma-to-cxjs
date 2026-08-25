# Why I break the rules I have already read

A post-mortem on the review of `src/app/pages/devices/[deviceId]/index.tsx` (issue #52,
branch `github-52-device-page`): five things I reported as rule violations after writing
the file and failing to catch any of them in my own post-edit check — and one of the five
that turned out not to be a violation at all.

> **Path note (issues #61–#67):** every `.claude/cxjs-conventions.md` below is a historical
> path. That one long file was moved to `.claude/cxjs/conventions.md` (#61), carved into
> seven topic files — `structure.md`, `jsx.md`, `bindings.md`, `api.md`, `controllers.md`,
> `typescript.md`, `CHECKLIST.md` — behind the router `.claude/cxjs/INDEX.md` (#62–#66), and
> then deleted (#67). The paths are left as written so the record stays accurate.

> **Coverage note (issue #86):** every entry below now carries a **Caught now by** marking —
> a lint rule, a checker rule, a checklist question, or nothing. Fourteen entries here: four
> caught by a lint rule, four by a checker rule, and **six by nothing at all**. The six are
> collected with the rest of the uncovered set in
> [`resting-on-attention.md`](resting-on-attention.md). "Nothing" is the honest answer and the
> reason the marking exists — #52 happened because a failure was *assumed* covered by a
> checklist that had never mentioned it.

Written 2026-08-20, after the user asked me to find the problems cold and I found them in
one pass. Same file, same rules, same model — the only thing that changed was that I had
not just written it.

**The headline: I did not miss these because I didn't know the rules. I missed them
because writing and checking were done by the same agent in the same breath, with no list
to check against and no artifact to show afterwards.** Some of the blame is on how the
rules are written, and that part is specific and fixable. Most of it is on the checking
step, which as currently specified cannot work.

---

## Part 1 — The findings, and the actual cause of each

Two separate columns on purpose: **Spec change** is whether the rule now reads correctly,
**Code** is whether the offending line in the device page was actually changed. A ticked
spec and an unticked code column is the normal state here — the rule was the point of this
session; the page was not.

| # | What I reported | Why it happened | What we decided to do | Spec change | Code | Caught now by |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | ~~`import { Repeater } from "cx/widgets"`~~ | **Withdrawn — never a violation. I was wrong twice over; see below.** | Name all 18 both-package symbols in the import table, state the ride-along rule outright, and scope the source-not-re-export rule to our own `src/` files | ✅ **DONE** 2026-08-20 — `.claude/cxjs-conventions.md`, new section "18 names come from BOTH `cx/ui` and `cx/widgets`"; table row for `cx/ui` now lists `Repeater`/`Rescope`/`History`; the open "..." dropped from the `cx/widgets` row; `DataProxy` gotcha and Import Conventions both cross-reference it | n/a — the line was already correct | **Nothing, deliberately.** A rule about which package a shared name comes from is a named non-goal (#75): 18 names come from both, and "fixing" it churns 27 files. The lesson is about how reviewing fails, not about code shape |
| 2 | `mod="default"` on the Tabbar, which already defaults to that | Never saw the rule — it is filed under a heading about something else. Spec defect A. | Give "drop a prop equal to its default" its own heading in the JSX chapter, leaving a pointer in the controller-seeding section where it lives now | ✅ **DONE** 2026-08-20 — `.claude/cxjs-conventions.md`, new "Omit a prop whose value is already its default" section in the JSX chapter, with the **string/enum** case (`<Tabbar mod="default">`) as the worked example, not just booleans; the controller-seeding paragraph now points at it; one line added to the `CLAUDE.md` quick reference. **Bigger fix, same day:** the real cause was the Figma pipeline telling me to write the DS variant name down as a mod, so `.claude/figma-to-cxjs-mapping.md` §3 now leads with "the baseline variant maps to NOTHING — no prop, and no name in the prop type" | ✅ **DONE** — `TabbarProps.mod` is now `?: "secondary"`, so the baseline has no name and `mod="default"` is a type error; the prop is gone from the device page and from the showcase entry. Build green | **Checker rule `check-typecheck`.** `TabbarProps.mod` no longer names `default`, so writing it fails the compiler. Checklist 1 is the general form, for a default the type system cannot remove |
| 3 | Two `PureContainer`s each holding one `Note` | Knew the rule, knew the reason it didn't apply, reached for the wrapper by reflex anyway. My fault. | Restate the single-child-wrapper rule as one mechanical test — **can the child carry the prop the wrapper is holding?** `visible` is inherited by every functional component, so nothing needs a wrapper just to be hidden (user's call, 2026-08-20) | ✅ **DONE** 2026-08-20 — `.claude/cxjs-conventions.md`, new "The test: can the child take the prop the wrapper is carrying?" table under Unnecessary Wrapper Elements; `CLAUDE.md` gotcha #5 rewritten to lead with the rule | ✅ **DONE** 2026-08-20, commit `2286350` — both wrappers gone; each `Note` carries its own `visible` | **Lint rule `local/no-single-child-wrapper`**, reported as checklist 2. A warning: it names the container, and whether the child can carry the prop is checklist question 2 |
| 4 | A wrapper div around one Tabbar | The house summary lists the exceptions to this rule and not the rule. Spec defect B. | Same rule as #3 — Tabbar declares `className?: ClassProp`, so it can take the class and the wrapper goes. Plus: state the rule before its exception in the `CLAUDE.md` quick reference | ✅ **partly** 2026-08-20 — the wrapper entries are fixed (gotcha #5 leads with the rule, #6 reworded since a spacer wraps nothing). Defect B's wider fix is NOT done: gotcha #8 and others are still bare "don't flag this" lines with no rule beside them | ✅ **DONE** 2026-08-20, commit `2286350` — the wrapper is gone; the `Tabbar` carries the class | **Lint rule `local/no-single-child-wrapper`**, reported as checklist 2 — the same rule as #3 |
| 5 | The same three-class value string written out four times | The rule says to go grep for repeats. I didn't run the grep. My fault. | No doc change — the rule already says to grep. Checklist line: "a class string repeated 3+ times in one file moves into the component". The value styling itself should move into `LabelValuePair` | ✅ **DONE** 2026-08-20 — the line is `.claude/cxjs/CHECKLIST.md` #3, with the grep that counts repeats | ✅ **DONE** 2026-08-20, commit `2286350` — the value's look moved into `LabelValuePair`; the call sites hand it bare text | **Lint rule `local/no-repeated-class-strings`**, reported as checklist 3. Not a warning — three copies of one string is a count, and a count needs no verdict |

**The page is now clean.** Finding #2 was fixed by changing a type rather than a line of
markup — see the section on it below. Findings #3 through #5 were applied to
`src/app/pages/devices/[deviceId]/index.tsx` on 2026-08-20 in commit `2286350`. Running
`.claude/cxjs/CHECKLIST.md` against the version of that file **before** that commit turns up
#3 (two `PureContainer`s around a single `Note`, lines 198 and 212) and #5 (the same class
string three times) — and against the file as it stands now, nothing.

Two of the four surviving findings are mine with no excuse; two are the docs pointing the
wrong way. All four got through the check step, and that is one cause, not four.

### #1 withdrawn — and the withdrawal is the more useful lesson

**There was no violation.** `import { Repeater, Tab } from "cx/widgets"` is correct, and
it is what the rest of this repo does. I reported it as the clearest defect of the five;
the user pushed back with "nothing is broken, obviously it can be imported from both", and
they were right.

What is actually true, checked in the installed package instead of reasoned about:

- Exactly **18 names** live in both `cx/ui` and `cx/widgets`, via one explicit re-export
  block at the top of `cx/widgets`'s index (`build/widgets/index.js:1-17`). It is the same
  object either way — one module, one class, no second copy, no behavioural difference.
- The repo imports one of those shared names from `cx/widgets` in **27 files**
  (`PrivateStore` x24, `LabelsTopLayout` x5, `ContentPlaceholder` x1) and from `cx/ui` in
  **12**. In all 39, the shared name rides along with a package the file already needed.
  That is a consistent unwritten rule, and the device page follows it — the same shape as
  `import { Icon, PrivateStore }`.

The doc defect was real but different from what I claimed: the import table omitted
`Repeater`, ended its `cx/widgets` row with an open "...", and said **nothing at all**
about the shared names — so the codebase had drifted into doing it both ways with no rule
to appeal to. Fixed 2026-08-20 in `.claude/cxjs-conventions.md`: the table lists
`Repeater`, a new section names all 18 and states the rule outright, and the
source-not-re-export rule is now explicitly scoped to our own files.

**Two mistakes of mine, and the second is the one worth remembering.**

1. I took "import from source, never through a re-export" — written for our own files
   under `src/` — and applied it to a published package whose entry points are barrels on
   purpose. Applied literally to `cx` it also condemns `computable`, which `cx/ui`
   re-exports from `cx/data`: source-chasing would evict it from `cx/ui` in seven files
   for no gain. **A rule's scope is part of the rule.** Carrying one across a boundary it
   never mentioned is how a correct rule produces a wrong finding.
2. I checked four files, all of which happened to say `cx/ui`, and wrote "this file is the
   only one that gets it wrong". I never grepped the other seventeen shared names, where
   the count runs 27-to-12 the other way. Same authorship-blind shortcut as the original
   bug, aimed at the review instead of the code: **I sampled until the answer looked
   settled, then generalised.** Finding a violation feels like the end of the search; it is
   the point where the search should widen.

The uncomfortable part: four of the five findings held up, and the one that collapsed was
the one I stated most confidently and supported with the most detail. The confidence came
from having built a tidy story, not from having counted.

---

## Part 2 — What is genuinely wrong with the specs

Not "the specs are bad". They are unusually good at explaining *why*, which is why the
components in this repo hang together. What they are bad at is being **checkable**.

### A. A rule about JSX props is hidden inside a section about store seeding — ✅ fixed 2026-08-20

"Drop a prop whose value is already its default" lives at `.claude/cxjs-conventions.md`
as a closing paragraph called "Corollary for props", inside a section headed **Starting
state lives in a Controller's `onInit`, and NEVER seeds a falsy value**.

That heading is about controllers and initial store state. Reviewing markup, there is no
reason to open it. The rule is genuinely related — a prop equal to its default is the same
nothing as seeding `false` over an unset key — but relatedness is a reason to
cross-reference, not a reason to file it there and nowhere else.

Fix: give it its own heading in the JSX chapter, and leave a pointer where it is now.

**Caught now by — nothing.** This one instance is caught: the Tabbar's `mod` union no longer
names `default`, so writing it fails the compiler. The defect itself — a rule filed where the
person who needs it will not look — is a judgment about where prose goes, and no check can
have an opinion on it. Rests on attention.

**Done 2026-08-20, and moving it exposed a second defect worth more than the filing.** The
old paragraph's examples were all booleans — `visible={true}`, `disabled={false}` — so even
somebody who had read it would not obviously match it to `mod="default"`, a **string**
prop restating a **string** default. The rule was not just badly filed, it was narrower
than it claimed. The new section leads with the enum case and the Tabbar example, and keeps
the load-bearing-`false` trap (`matchWidth={false}`, `pad={false}`) with a sharper test:
read the component's declared default, don't infer it from how the value looks.

#### But the rule was never the real cause — and "don't repeat a default" is too obvious to need one

Asked why I wrote it at all, the honest answer is that **I was not thinking about defaults
when I wrote that line.** The Figma pipeline says: read the DS variant off the node, map it
to a CxJS `mod` (`.claude/figma-to-cxjs-mapping.md` §3). The device frame uses the Tabbar's
`Default` variant. So I wrote the variant's name down as a mod. In my head it was a
**record of which variant this is**, not a prop restating a default — which is exactly why
a rule about `visible={true}` never fired.

That makes it a predictable class, not a lapse of care: **every DS component has a resting
variant** (`Default`, `Neutral`, `Idle`, `Normal`), the layout frame is usually using it,
and the mechanical move is to write its name down. This repo had already hit it twice and
recorded the answer both times as a fact about the component instead of a rule — Button
(`Mod = Neutral` → no mod) and Alert ("three mods only, no Default/Neutral").

Worse, the Tabbar's own stylesheet already knew: `components/tabbar/index.scss` says in its
comment that the base block *is* the Default look, "so `cxm-default` needs no rule". The
string was dead on arrival — it emits a class nothing styles. But the props file declares
`mod?: "default" | "secondary"` and documents "Defaults to `default`", so writing the dead
value was legal, typed and autocompleted.

**So the fix is not another rule.** Two things, in order of strength:

1. **Make it not compile.** Don't name the baseline in the union — `mod?: "secondary"`.
   Then `mod="default"` is a type error and nobody has to remember anything. An obvious
   rule belongs in the compiler, not in memory; a nameable value that does nothing is an
   API defect. ✅ **done 2026-08-20** — `components/tabbar/model.ts` now types
   `mod?: "secondary"` and both call sites drop the prop (the device page and the showcase
   entry, which was writing `mod="default"` too). `vite build` green; typecheck error count
   unchanged at 65, all pre-existing and none in the touched files.
2. **Fix the generating rule, not the checking rule.** ✅ **done 2026-08-20** —
   `.claude/figma-to-cxjs-mapping.md` §3 now opens with "The baseline variant maps to
   NOTHING — no prop, and no name in the prop type", with the Tabbar as the worked case and
   the three rediscoveries listed. §3 is the instruction that produced the bug, so it is
   where the correction belongs.

### B. The house summary lists the exceptions and drops the rule — ✅ fixed 2026-08-20

`CLAUDE.md`'s quick-reference gotchas include "a div around a `Repeater` is NOT an
unnecessary wrapper" (#5) and "a spacer div is NOT an unnecessary wrapper" (#6). The rule
those are exceptions to — don't wrap a single child in a container just to hang a class on
it — is not in the summary at all. So the version of this rule I carry into the moment of
writing is, roughly, *wrappers are usually fine, don't flag them*. Which is the opposite of
the rule.

The same shape shows up elsewhere: the summary is heavy on "do NOT flag X" entries. Each
one exists because I once flagged something wrongly, which is fair — but the accumulated
effect is a summary tuned to suppress findings rather than to produce them.

Fix: every "this is not a violation" line in the quick reference gets the rule it
qualifies stated immediately before it, in the same bullet.

**Done for the wrapper rule, 2026-08-20 — and the fix went further than restating it.**
The user's call was to replace the judgment call with one mechanical test: *can the child
carry the prop the wrapper is holding?* Raw elements always take a class; a functional
component takes `className` only if it declares the prop; `visible` is inherited by all of
them, so nothing ever needs a wrapper merely to be hidden. The real exception is narrow
and has a reason — `Repeater`, `PureContainer`, `DataProxy`, `Restate` and
`ContentPlaceholder` emit no DOM element, so a class has nowhere to land. Gotcha #5 now
leads with the rule and ends with that exception, which is the ordering this whole defect
is about.

**Caught now by — nothing.** A test can assert that a phrase is present — that is what
`tools/check/claude-md-doc.test.mjs` does for two whole sections of `CLAUDE.md`. It cannot
assert that a rule is stated *before* its exception and in the same breath, and a test that
tried would need rewriting every time a line is reworded. Rests on attention.

**Gotcha #8 rewritten the same way, 2026-08-20 — the last one of this shape.** It used to
say only "props shadowing model imports is correct — don't rename the prop", which tells a
reader what not to flag and nothing about what to do. It now leads with the rule: when a
borrowed-data prop and the model key it bridges into share a name, the **prop** keeps the
name and the accessor comes out of the import, so there is exactly one of that name in the
file — and never rename the prop to dodge the clash. Worth noting: **no component in this
repo currently has that collision** (the only `PrivateStore`/`Restate` users are
`panel-header` and `section`, neither of which clashes), so this entry is carried-over
guidance occupying a slot in a nine-item summary. Stating it properly is right either way;
whether it earns a place in the compressed layer is a separate question, raised with the
user and left open.

### C. Rules stated as prose invite reasoning; rules stated as lists invite checking — ✅ done for the import case

Finding #1 is the cautionary case here. "Import directly from the source, never through a
re-export" is a principle, so I *reasoned* from it — and reasoning is exactly what let me
apply it to a package it was never about. A closed list ("these 18 names, either package,
take the one already there") cannot be reasoned into the wrong answer; it can only be
looked up.

So where a rule has a finite set behind it, write the set down. The prose stays, for the
why; the list is what makes the rule survive contact with a real file.

**Caught now by — nothing.** Nothing can tell that a paragraph has a closed list hiding
inside it. Rests on attention.

### D. There is too much text for "read it before you start" to mean anything — ✅ fixed 2026-08-21

The CxJS conventions are ~2,000 lines. The CSS conventions, the Figma mapping doc, the
migration pitfalls and the in-context page rules are four more files on top, and
`CLAUDE.md` instructs me to read all of them before assorted kinds of work. I do read
them. What survives into the moment I am writing line 157 of a page is a compressed gist,
and compression is exactly where "omit a prop equal to its default" gets dropped and
"don't flag wrappers" gets kept.

Fix: not shortening the docs — the prose is what makes the decisions stick. Add a derived,
flat checklist (Part 4) whose only job is to be run against a diff. The prose teaches; the
checklist catches.

**Done, in two parts (issues #61–#67).** The checklist landed at `.claude/cxjs/CHECKLIST.md`.
And the ~2,000-line file was split into seven topic files behind `.claude/cxjs/INDEX.md`,
whose first table is keyed on **the file you are about to write** — so "read it before you
start" now means reading one file of a few hundred lines that is about the thing in front
of you, not compressing everything into a gist. The prose was kept in full; only its
packaging changed.

**Caught now by — checker rule `tools/check/checklist-doc.test.mjs`.** The defect was that
the readable surface keeps growing, so the fix needs guarding, not just doing. That test holds
the checklist and the machine in step: a line the checker answers outright must be gone from
the human list, a line the checker can only assist on must still be there, and no line may be
renumbered. Without it a rule lands in `tools/check/` while its question quietly stays on the
list, and the list grows back to the page nobody reads.

---

## Part 3 — What is wrong with the process, which matters more

### The post-edit check as written cannot work — ✅ rewritten 2026-08-21 (issue #67)

> **Fixed.** `CLAUDE.md`'s post-edit step now says: run `.claude/cxjs/CHECKLIST.md` against
> `git diff`; hand the checklist and the diff to a fresh subagent when the change touches
> more than a couple of files; and **report what was checked and what was found** — the
> word "silently" is gone. What follows is the diagnosis that produced that rewrite, kept
> as written.

`CLAUDE.md` said: after making changes, re-read the two conventions files, check every
edited file against all rules, **fix violations silently**, and only tell the user if
something was found.

Three things go wrong at once.

1. **Re-reading 3,000+ lines of prose is not a check.** It produces a feeling of diligence
   and no coverage. There is no point at which I have to answer "did I check the props
   against their defaults? yes/no".
2. **The author is the reviewer, minutes later.** I had just written a hundred lines of
   commentary in that file arguing why its structure is right. Nobody in that state audits
   their own markup. When the user asked me to look cold, the authorship pull was gone and
   everything came out in one pass — same rules, same file, same model.
3. **"Fix silently" removes the evidence.** A check that produces no artifact cannot be
   audited, cannot be seen to have been skipped, and gives me no reason to be thorough.
   Compare `verification-before-completion`, which the repo already has: evidence before
   assertions. The post-edit check is the one place that rule is inverted.

### Prose effort crowded out mechanical checking

That file is 222 lines, and well over half is commentary explaining why the heading block
sits in the card, why the tab is a trigger and not a computable, why the back arrow pushes
a path instead of calling browser-back. That writing is good and I stand behind it. But
the last commit message on the branch is "LabelValuePair switches shape by class, not by
branching JSX" — a genuinely careful design point — landing in a file that contains four
copies of the same class string and two wrappers around single children. Attention went to
the interesting half and never came back for the boring half.

The boring half is the half a checklist is for.

### Reviewing is a job with its own failure modes

Finding #1 says something the rest of this file doesn't: switching from author to reviewer
does not make me reliable, it changes which mistakes I make. As author I skip the boring
checks. As reviewer I over-reach — I take a principle further than its scope, sample a few
files, and write the confident sentence. So a review needs its own discipline: for any
finding stated as "this file is the only one", grep the whole repo before saying it; and
when a finding rests on reading a rule broadly, check whether the rule says what it is
about.

---

## Part 4 — What to change, ranked

Status so far: the import-map fix is **done** (see finding #1), and so are items 1, 2 and 3 —
the checklist, the post-edit rewrite that makes anything run it, and the lint layer underneath
both (#80–#82). Items 4 and 5 are still **open**, and both rest on attention. Tick items here
as they land, and update the "Spec change" column in Part 1 to match.

1. ✅ **DONE** 2026-08-20 (issue #63) — the checklist landed at `.claude/cxjs/CHECKLIST.md`,
   inside the split folder rather than beside it, and `INDEX.md` routes to it as the row that
   fires before any change is called done. Originally specified as `.claude/CHECKLIST.md` — one flat numbered line per mechanically checkable
   rule, nothing else, no rationale, roughly a page. Props equal to their default.
   Single-child wrappers. `visible` on a functional component instead of a wrapper. Class
   strings repeated 3+ times. Suffix props (`-expr`/`-bind`/`-tpl`). Raw `<button>`.
   `{cond && <JSX>}`. Hardcoded px/hex. `import type`. Derived from the conventions docs,
   not a replacement for them, and written to be run against a diff rather than read.
   **Caught now by — checker rule `tools/check/checklist-doc.test.mjs`**, which keeps the
   list from growing back: see defect D above.
2. ✅ **DONE** 2026-08-21 (issue #67) — **the post-edit step in `CLAUDE.md` is rewritten**:
   run the checklist against `git diff` and report the result — what was checked, what was
   found — rather than fixing silently. Where the change spans more than a couple of files,
   hand the checklist and the diff to a fresh subagent that did not write the code.
   Authorship blindness is the single biggest factor in this post-mortem and a subagent is
   the cheapest fix for it.
   **Caught now by — checker rule `tools/check/claude-md-doc.test.mjs`** (added by #86). All
   three halves of the rewrite are prose, so any of them could be summarised away in an edit
   and nothing would fail. The test holds them: the step names `npm run check` and the
   checklist and points them at `git diff`, it still offers a fresh reviewer that did not
   write the code, and it still says to report what was found rather than fixing without
   saying so — the word the rewrite removed was "silently".
3. ⬜ **Lint what is genuinely mechanical**, and only that. An eslint `no-restricted-syntax`
   pass can catch the suffix props, raw `<button>`, `import type`, and `&&` inside JSX —
   each of which is unambiguously wrong in this project. **Do not lint the cx import
   packages**: both spellings of a shared name are correct, and a rule "fixing" them would
   churn 27 files to no end. That temptation is what produced finding #1.
   **Caught now by — the lint layer itself, and this item is done** (#80, #81, #82):
   `eslint.config.mjs` carries thirteen code-shape rules and `stylelint.config.mjs` four SCSS
   ones, all reported through `npm run check` under their checklist numbers. The warning not
   to lint the cx import packages was honoured — the config says so in its own doc comment.
4. ⬜ **Fix the two doc defects** (A and B): promote the omit-default-prop rule to its own
   heading in the JSX chapter, and pair every "not a violation" line in the quick
   reference with the rule it qualifies.
   **Caught now by — nothing.** Half done: the omit-default rule got its heading and three
   gotchas were rewritten, the rest were not. Same reason as defect B — nothing can tell that
   a bullet states its rule before its exception. Rests on attention.
5. ⬜ **Treat a big explanatory comment block as a signal to slow down, not a sign of care.**
   When I have written several paragraphs about why a file's structure is right, that is
   the moment its mechanical details are least likely to have been checked. Run the
   checklist last, after the prose, deliberately.
   **Caught now by — nothing.** This is a statement about where attention goes, and nothing
   can measure that. Rests on attention.

---

## How to use this file

Add a row when a rule that was already written down gets broken anyway, and say which
cause it was: docs pointing the wrong way, docs unfindable, summary inverted, no
checklist, author-reviewing-self, or reviewer-over-reaching. If a cause keeps recurring,
the fix is structural — a checklist line or a lint rule — not another paragraph of prose.

**Then mark it (issue #86).** Every entry says what catches it now: a lint rule, a checker
rule, a checklist question, or nothing. Write the rule's actual name or the checklist number
— never "covered", which is the word #52 died on. If the answer is nothing, say so plainly and
add it to [`resting-on-attention.md`](resting-on-attention.md); if the entry turns out to be
mechanizable, write the rule or file a ticket for it rather than leaving a note.

And when a finding is withdrawn, keep it in the table struck through, with the reason.
A withdrawn finding is the only evidence this file has about how the reviewing itself
fails.

_Started 2026-08-20 from the device screen (#52) review._
