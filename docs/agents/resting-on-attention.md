# What nothing catches

The 18 recorded failures that **no machine will catch again**, in one list.

Three documents record what has already gone wrong here, and since #86 every entry in all
three is marked with what catches it now: a lint rule, a checker rule, a checklist question,
or nothing. This page collects the "nothing" ones — the set that depends entirely on somebody
remembering, read at a glance instead of gathered from three files.

That is the whole point of it. #52 happened because a failure was **assumed** covered by a
checklist that had never mentioned it. Knowing exactly which past failures have nothing behind
them is worth more than a longer list of the ones that do.

Counts across the three documents, 35 entries:

| Marking | Entries |
| --- | --- |
| Lint rule | 5 |
| Checker rule | 4 |
| Checklist question | 8 |
| **Nothing — resting on attention** | **18** |

---

## From the #52 post-mortem — `docs/agents/spec-following-failures.md`

| Entry | What it says | Why nothing catches it |
| --- | --- | --- |
| Finding 1 (withdrawn) | Importing a shared name from `cx/ui` versus `cx/widgets` is not a violation — 18 names come from both, and a rule "fixing" it would churn 27 files | **Deliberately unenforced.** Named as a non-goal in #75; this exact temptation produced the one withdrawn finding in the #52 review. The lesson is about reviewing, not about code shape: a rule's scope is part of the rule, and finding a violation is where the search should widen, not end |
| Defect A | A rule about JSX props was filed inside a section about store seeding, so nobody reviewing markup would open it | The specific instance is caught — the Tabbar's `mod` union no longer names `default`, so writing it is a type error. The *class* of defect — a rule filed where the person who needs it will not look — is a judgment about where prose goes |
| Defect B | The house summary lists the exceptions to a rule and drops the rule, so the version carried into the moment of writing is the opposite of the rule | A test can assert a phrase is present. It cannot assert that a rule is stated *before* its exception and in the same breath, and one that tried would have to be rewritten every time a line is reworded |
| Defect C | Where a rule has a finite set behind it, write the set down — prose invites reasoning, and reasoning is what applied a rule about our own files to a published package | A writing practice. Nothing can tell that a paragraph has a closed list hiding inside it |
| Ranked 4 | Pair every "not a violation" line in the quick reference with the rule it qualifies | Half done: the two wrapper gotchas and #8 were rewritten, the rest were not. Same reason as defect B |
| Ranked 5 | A big explanatory comment block is a signal to slow down, not a sign of care — run the checklist last, after the prose | This is a statement about where attention goes. Nothing can measure it |

## From the page-building rules — `.claude/components-in-context.md`

| Entry | What it says | Why nothing catches it |
| --- | --- | --- |
| R1 | The back arrow belongs to Breadcrumbs, not to the application frame | Which component owns a piece of a page is a design decision. No file is wrong on its own |
| R2 | A list page's search / filter / refresh bar belongs to the Table | Same. The failure is building a second bar above the one the table already owns, which is only visible with both in front of you |
| R3 | A page heading block is page content, not frame furniture — the frame reserves no space for it | Same. Copying a frame that shows an empty band reproduces an oversight, and only a person can see it is one |
| R4 | A catalog link proven against `href="#"` has never really been clicked — a real app address in a plain anchor is a full page reload | A rule could flag an app-shaped `href` on a raw anchor, but `#` is the catalog's legitimate placeholder and there are no other call sites yet. Worth revisiting the next time a component carries a real address |
| R6 | A catalog prop typed plain `string` cannot carry live data — the first page that binds it does not compile | **Mechanizable, and filed:** #98. Left here until that lands |
| Open finding 1 | Four sidebar destinations share one compass icon; reads as the default nobody swapped | A question for the designer, not a rule. Whether two destinations *should* share a glyph is intent |
| Open finding 2 | The logo's letters are near-black, so on the dark sidebar the product name all but disappears | Same — waiting on a dark version of the DS `Logo` |
| Open finding 3 | The Slots half of the device screen was never drawn, so the tab opens onto nothing | Same — waiting on the design |

## From the Figma pitfalls — `.claude/figma-migration-pitfalls.md`

Most of this document lands here, and that is expected: reading a rendered node correctly is
not something a static check can do, and #75 names automating it as a non-goal.

| Entry | What it says | Why nothing catches it |
| --- | --- | --- |
| P3 | When two elements share a value in the render, bind both to whichever token carries that value — there is no "correct-sounding" token coming | Requires knowing two elements render the same colour, which only the render shows |
| P5 | `vite preview` serves a half-rebuilt `dist` — verify against `vite dev` | A process habit. The `preview` script is legitimate for its own purpose |
| P7 | The stock `node_modules/cx/dist` CSS is not what the project ships — read the live computed styles, in every interaction state | Nothing can read a hover state for you. The stock dist has no `.cxe-radio-input:hover` rule and the themed build does, which is how one shipped bug got through |
| P8 | To read any mode's token values, reach for the REST Variables API dump first — all modes, one call | A statement about which tool to reach for. The failure was believing "MCP reads light only" for months |

---

## How this list changes

An entry leaves only when something real catches it: a lint rule, a checker rule, or a
checklist question, named in its home document and struck from here. Two left in #86 — R5
became `local/no-duplicate-put-into` (checklist 29), and P9 and P11 became checklist question
30.

An entry arrives when a new failure is recorded in one of the three documents and nothing
mechanical covers it. Writing it down here is the point at which it becomes honest to say the
failure can happen again.
