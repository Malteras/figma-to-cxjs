---
name: fresh-review
description: Hand a diff to one reviewer that did not write it. Use when the user approves the post-edit review offer, asks to review a branch or a diff, asks whether a change matches its ticket, or when another skill needs an independent pass before a commit.
---

# Fresh review

An author reviewing their own work minutes later does not see it. That is the finding of the
#52 post-mortem: the same agent found all four violations in one pass, once it was no longer
the author. So the review is never done inline — it is always handed to a subagent that did
not write the code. One subagent, one round: see step 2 before reaching for more.

**Never spawn a reviewer unasked.** Reaching this skill means the user already said yes, or
typed its name. If neither happened, offer and wait.

## 1. Name every changed file

```bash
git status --short
git diff --name-only --diff-filter=d HEAD
git ls-files --others --exclude-standard
```

New work is usually **untracked**, so it is absent from `git diff` — the third command is not
optional. Done when the brief lists every changed and new file by path. A file the reviewer
is not told to open is a file nobody reads.

## 2. One reviewer, on Sonnet, once

**One subagent, `model: "sonnet"`.** Not two, not Opus. Two Opus reviewers cost roughly eight
minutes a round, and the second round found nothing the first would not have.

It carries both axes in a single brief:

- **Conventions** — does the code follow this repo's written rules?
- **Spec** — when a ticket, issue or PRD exists, does the code do what was asked?

**One round.** Fix what comes back and move on — do not send the fixes out for another pass.
A finding you fixed with a test in front of it does not need a second opinion, and the second
opinion is where the time goes.

## 3. Write the brief

One brief, all seven:

1. **Fresh framing.** "You did NOT write this code." Read-only: report problems, fix nothing,
   edit nothing.
2. **The file list** from step 1, with an instruction to read each one in full.
3. **The rulebooks**, by path — `.claude/cxjs/CHECKLIST.md` line by line, `.claude/cxjs/INDEX.md`
   and the topic files behind it for why a line says what it says, `.claude/css-conventions.md`
   when any `.scss` changed, `CLAUDE.md` at the root. Plus, when one exists, the ticket body and
   the spec file it names — with the acceptance criteria answered one by one.
4. **Which files are exempt, and which are held to everything.** A file whose job is to be
   wrong — a fixture, a sample of a violation — must not be reported for the violation it
   exists to carry. Say so explicitly, or the reviewer wastes its pass on it. An **exemplar**
   is the opposite: a file whose job is to model correct style is held to the entire rulebook,
   and a slip there is a real finding, because it is what people copy.
5. **A repro per finding.** A concrete input that produces the wrong output, or command output
   the reviewer ran itself. Not "this could fail" — the actual failing invocation. This is what
   separates a reviewer that breaks the code from one that speculates about it.
6. **Where to hunt**, for anything that is not app code: wrong regex behaviour, off-by-one line
   numbers, empty input, a missing file, CRLF, a path with a space or a non-ASCII character, a
   file both staged and untracked — and above all **anything that would make a check silently
   match nothing**, which is invisible and therefore the worst shape available.
7. **The report format** — three markers, sorted red first, then orange, then green:

   - 🔴 **Severe.** Produces a wrong result, or hides one: a false pass, a check that matches
     nothing, data lost, a handler that never fires, a missing focus state.
   - 🟠 **Real, not severe.** A genuine violation that produces no wrong output — a convention
     slip, a missing test, a name that misleads.
   - 🟢 **Checked, clean.** One line, no explanation, no defence of why it is fine.

   Red and orange each carry `file:line` and a repro. Green carries neither — it is a coverage
   line, and prose there is what the ban on "no action needed" was aimed at.

   No praise, no summary of the code back.

## 4. Triage every finding, in the open

Each finding ends in exactly one of three states, and none of them is silence:

- **Taken** — fixed. If the fix changes behaviour, write the failing test first, watch it fail,
  then fix it. A reviewer's finding is not more trustworthy than your own code.
- **Declined** — not fixed, with the reason said out loud. Out of scope, wrong, or a cost not
  worth paying.
- **Disputed** — you think the reviewer is wrong. Say why. Other agents report misleading
  results; do not implement on reflex.

Done when the count of findings received equals taken plus declined plus disputed. A finding
that quietly vanishes is worse than one never found, because the report implies it was handled.

## 5. Report to the user

Same three markers, same order. 🔴 in plain words, saying what it actually broke. 🟠 with its
verdict. 🟢 as a flat list, so the areas that were examined and came back clean are visible
without being argued.

Every declined or disputed finding keeps its reason in the report. Then the gate: the commands
you ran and their output.

**On green, this skill overrides the repo's refactor-report rules on purpose.** `CLAUDE.md`
says omit anything with nothing in it — right for a refactor report, wrong here. A review whose
output only lists failures cannot be told apart from a review that examined almost nothing, and
an invisible pass is the exact failure the mechanical-rule work exists to stamp out. Green is a
coverage line, never a rebuttal: name the area, stop.
