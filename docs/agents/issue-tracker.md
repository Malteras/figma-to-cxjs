# Issue tracker: GitHub (+ Project board)

Issues and PRDs for this repo (`Malteras/figma-to-cxjs`) live as GitHub issues. Use
the `gh` CLI for all operations. Status/priority/size tracking additionally lives on
a **GitHub Project (v2) board**, not just issue labels — see below.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v` — `gh` does this automatically when run inside a clone.

## Project board — "Figma → Claude → CxJS" (project #4)

- **URL**: https://github.com/users/Malteras/projects/4
- **Owner**: `Malteras` (a **user**-owned project, not org-owned — `gh project` commands need `--owner Malteras`)
- **Project number**: `4` (node id `PVT_kwHOAJ2mvM4Bathm`, for GraphQL calls that need it directly)
- **Fields**: `Status` (`Backlog` / `Ready` / `In progress` / `In review` / `Done`), `Priority` (`P0`/`P1`/`P2`), `Size` (`XS`/`S`/`M`/`L`/`XL`), plus the standard `Assignees`/`Labels`/`Milestone`/`Linked pull requests`/`Parent issue`/`Sub-issues progress`/dates.

Commands (all need `--owner Malteras`):

- **List items with status/priority/size**: `gh project item-list 4 --owner Malteras --format json`
- **Read one field's id** (needed before editing, since `item-edit` takes field/option ids not names): `gh project field-list 4 --owner Malteras --format json`
- **Move an item to a new Status** (or set Priority/Size): `gh project item-edit --project-id PVT_kwHOAJ2mvM4Bathm --id <item-id> --field-id <field-id> --single-select-option-id <option-id>` — resolve `<item-id>` from `item-list`, `<field-id>`/`<option-id>` from `field-list`.
- **Add an existing issue to the board**: `gh project item-add 4 --owner Malteras --url <issue-url>`

When a skill says "check the board" / "what's ready for the AFK agent", read `Status` off `item-list`, not just open/closed issue state — an open issue can still be `Backlog` (not yet ready to start).

## Pull requests as a triage surface

**PRs as a request surface: no.** _(Set to `yes` if this repo treats external PRs as feature requests; `/triage` reads this flag.)_

When set to `yes`, PRs run through the same labels and states as issues, using the `gh pr` equivalents:

- **Read a PR**: `gh pr view <number> --comments` and `gh pr diff <number>` for the diff.
- **List external PRs for triage**: `gh pr list --state open --json number,title,body,labels,author,authorAssociation,comments` then keep only `authorAssociation` of `CONTRIBUTOR`, `FIRST_TIME_CONTRIBUTOR`, or `NONE` (drop `OWNER`/`MEMBER`/`COLLABORATOR`).
- **Comment / label / close**: `gh pr comment`, `gh pr edit --add-label`/`--remove-label`, `gh pr close`.

GitHub shares one number space across issues and PRs, so a bare `#42` may be either — resolve with `gh pr view 42` and fall back to `gh issue view 42`.

## When a skill says "publish to the issue tracker"

Create a GitHub issue. Add it to project #4 (`gh project item-add 4 --owner Malteras --url <issue-url>`) if it should be tracked on the board.

## Specs and tickets: a spec lands IN the ticket it belongs to

`/to-spec` and `/write-a-spec` save a Markdown file under `docs/specs/` and, by default,
stop there. **When the work already has a ticket that was created before it was specced
— a stub, a one-line placeholder, a ticket written from a frame list — the finished spec
becomes that ticket's body.** Do not leave the ticket pointing at a file; a stub that
outlives its spec is how two descriptions of the same work drift apart.

The sequence:

1. Spec skill writes `docs/specs/<feature>.md`.
2. Replace the ticket body with that spec (`gh issue edit <n> --body-file docs/specs/<feature>.md`),
   keeping a line at the top linking back to the file.
3. Move the ticket's board `Status` from `Backlog` to `Ready`.
4. Then `/to-tickets` slices it into the issues actually worked on.

The local file stays the editable source; the ticket body is the published copy. When the
spec changes, update both — re-run the `issue edit` rather than hand-patching the ticket.

A ticket created *from* a spec (by `/to-tickets`) is the other direction and needs none
of this: it links to its parent instead of restating it.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`. If status/priority/size context is needed, cross-reference `gh project item-list 4 --owner Malteras --format json` by issue number.

## Wayfinding operations

Used by `/wayfinder`. The **map** is a single issue with **child** issues as tickets.

- **Map**: a single issue labelled `wayfinder:map`, holding the Notes / Decisions-so-far / Fog body. `gh issue create --label wayfinder:map`.
- **Child ticket**: an issue linked to the map as a GitHub sub-issue (`gh api` on the sub-issues endpoint). Where sub-issues aren't enabled, add the child to a task list in the map body and put `Part of #<map>` at the top of the child body. Labels: `wayfinder:<type>` (`research`/`prototype`/`grilling`/`task`). Once claimed, the ticket is assigned to the driving dev.
- **Blocking**: GitHub's **native issue dependencies** — the canonical, UI-visible representation. Add an edge with `gh api --method POST repos/Malteras/figma-to-cxjs/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`, where `<blocker-db-id>` is the blocker's numeric **database id** (`gh api repos/Malteras/figma-to-cxjs/issues/<n> --jq .id`, _not_ the `#number` or `node_id`). GitHub reports `issue_dependencies_summary.blocked_by` (open blockers only — the live gate). Where dependencies aren't available, fall back to a `Blocked by: #<n>, #<n>` line at the top of the child body. A ticket is unblocked when every blocker is closed.
- **Frontier query**: list the map's open children (`gh issue list --state open`, scoped to the map's sub-issues / task list), drop any with an open blocker (`issue_dependencies_summary.blocked_by > 0`, or an open issue in the `Blocked by` line) or an assignee, and prefer one whose board `Status` is `Ready` over `Backlog`; first in map order wins.
- **Claim**: `gh issue edit <n> --add-assignee @me` — the session's first write. Optionally also move its board `Status` to `In progress`.
- **Resolve**: `gh issue comment <n> --body "<answer>"`, then `gh issue close <n>`, then append a context pointer (gist + link) to the map's Decisions-so-far. Board `Status` typically auto-moves to `Done` on close (verify — GitHub's built-in workflow does this if enabled on the project).
