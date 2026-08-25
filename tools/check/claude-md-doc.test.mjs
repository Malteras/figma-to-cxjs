import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

/**
 * `CLAUDE.md`'s closing rule, under test.
 *
 * The rule says a ticket is not done until every acceptance criterion has been restated
 * verbatim and answered with evidence. It is prose, so nothing can force an agent to obey
 * it — but the same failure that produced it can happen to the rule itself: it gets softened
 * into a summary, or the "say so when a criterion cannot be met" half quietly disappears in
 * an edit, and no one notices because prose does not fail a build. These tests hold the three
 * load-bearing halves in place: restate verbatim, answer with output or a `file:line`, and
 * say out loud when a criterion is not met.
 */
const CLAUDE_MD = fileURLToPath(new URL("../../CLAUDE.md", import.meta.url));

const read = () => readFileSync(CLAUDE_MD, "utf8");

/**
 * The prose with its line breaks flattened. The document is hard-wrapped, so any phrase the
 * tests look for can straddle two lines; matching the wrapped text would make the tests
 * dictate where a sentence breaks, which is not what they are for.
 */
const flat = (text) => text.replace(/\s+/g, " ");

/** One section of the document, from the heading that opens it to the next `##` heading. */
const sectionFrom = (text, heading) => {
    const start = text.search(heading);
    if (start < 0) return "";
    const rest = text.slice(start + 1);
    const end = rest.search(/^## /m);
    return end < 0 ? rest : rest.slice(0, end);
};

/** The section carrying the acceptance-criteria rule. */
const section = (text) => sectionFrom(text, /^## Answering Acceptance Criteria$/m);

/** The post-edit section, from its heading to the next `##` heading. */
const postEditSection = (text) => sectionFrom(text, /^## Post-Edit Convention Check$/m);

/**
 * The post-edit step, under test — ranked change 2 of the #52 post-mortem, and the
 * instruction every other rule in this repo depends on being carried out.
 *
 * The post-mortem's diagnosis was that the step as previously written could not work: it
 * said re-read the prose, fix violations *silently*, and tell the user only if something
 * turned up. All three halves of the rewrite are load-bearing and all three are prose, so
 * nothing stops one of them being summarised away in an edit — which is how the step goes
 * back to being the thing that failed. These tests hold them in place: run the checker,
 * answer the checklist against the diff, offer a fresh reviewer on a multi-file change, and
 * report what was found rather than fixing without saying so.
 */
describe("CLAUDE.md — the post-edit convention check", () => {
    it("carries the step in its own section", () => {
        expect(postEditSection(read())).not.toBe("");
    });

    it("names the command and the checklist, and points them at the diff", () => {
        const body = flat(postEditSection(read()));
        expect(body).toMatch(/npm run check/);
        expect(body).toMatch(/CHECKLIST\.md/);
        expect(body).toMatch(/git diff/);
    });

    it("keeps the offer of a fresh reviewer for a multi-file change", () => {
        // Authorship blindness is the single biggest factor in the post-mortem, and a
        // subagent that did not write the code is the cheapest fix for it.
        const body = flat(postEditSection(read()));
        expect(body).toMatch(/subagent/);
        expect(body).toMatch(/did not write the code/);
    });

    it("requires the result to be reported, not fixed silently", () => {
        const body = flat(postEditSection(read()));
        expect(body).toMatch(/[Rr]eport what was checked/);
        // The word the rewrite removed: a check that leaves no trace cannot be audited.
        expect(body).toMatch(/without saying so is not\s*allowed|Fixing without saying so/);
    });
});

describe("CLAUDE.md — answer acceptance criteria with evidence", () => {
    it("carries the rule in its own section", () => {
        expect(section(read())).not.toBe("");
    });

    it("sits next to the post-edit convention check", () => {
        // Same shape of rule — run the thing, then report what it said — so the two are read
        // together or neither is.
        const text = read();
        const postEdit = text.search(/^## Post-Edit Convention Check$/m);
        const rule = text.search(/^## Answering Acceptance Criteria$/m);
        expect(postEdit).toBeGreaterThan(-1);
        expect(rule).toBeGreaterThan(postEdit);
        // From just past the post-edit heading to the rule's own heading: no third section
        // may sit between them.
        expect(text.slice(postEdit + 1, rule)).not.toMatch(/^## /m);
    });

    it("says the criteria are restated verbatim", () => {
        expect(flat(section(read()))).toMatch(/verbatim/);
    });

    it("says the answer is command output or a file:line", () => {
        const body = section(read());
        expect(flat(body)).toMatch(/command output/);
        expect(flat(body)).toMatch(/`file:line`/);
    });

    it("rules out the bare word done as an answer", () => {
        expect(flat(section(read()))).toMatch(/never [^.]*\bdone\b/i);
    });

    it("says what to do when a criterion cannot be met", () => {
        const body = section(read());
        expect(flat(body)).toMatch(/cannot be met/);
        expect(flat(body)).toMatch(/\bwhy\b/);
    });
});
