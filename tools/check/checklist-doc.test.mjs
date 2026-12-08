import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { rules } from "./index.mjs";

/**
 * The checklist document itself, under test.
 *
 * `CHECKLIST.md` is the list a person answers by hand, and the whole point of the checker is
 * that a line moves out of it once a machine can answer it. Nothing enforces that by itself:
 * a rule can land in `tools/check/` while its line quietly stays on the human list, and the
 * list grows back to a page nobody reads. These tests hold the two in step — the numbers the
 * checker covers outright must be gone from the list, and the numbers left must be the ones
 * a person actually has to answer.
 */
const CHECKLIST = fileURLToPath(new URL("../../.claude/cxjs/CHECKLIST.md", import.meta.url));

/**
 * The lines that stay because the checker can only ever name candidates on them: it lists
 * what it found, a person gives the verdict. Every one of these has a rule behind it, so
 * "has a rule" alone cannot be the test for whether a line leaves the document.
 */
const ASSISTED = [2, 4, 20, 24, 29];

/**
 * The lines no machine can answer at all — the six the ticket (#85) enumerates; 30, added by
 * #86 when the audit of the three failure logs found two shipped components broken on Figma
 * geometry with no line asking about it; 13, which stopped being "export has no JSDoc" (an
 * assisted rule) and became "does this comment mark a departure from the design" when the
 * JSDoc rule was retired; 31, close-only buttons use `dismiss`; and 32-34, the modal
 * controller, design values as sample data, and field names from the record type.
 */
const JUDGMENT = [1, 13, 22, 25, 26, 27, 28, 30, 31, 32, 33, 34];

const read = () => readFileSync(CHECKLIST, "utf8");

/** The numbered items, as the Markdown list writes them: `N. ` at the start of a line. */
const numberedItems = (text) =>
    [...text.matchAll(/^(\d+)\. /gm)].map((match) => Number(match[1]));

/** Every checklist number the checker has a rule for, assisted ones included. */
const automatedNumbers = () =>
    rules
        .map((rule) => /^checklist-(\d+)$/.exec(rule.id))
        .filter(Boolean)
        .map((match) => Number(match[1]));

/** The numbered items of each `##` section, in the order the document writes them. */
const sectionItems = (text) =>
    text
        .split(/^## /m)
        .slice(1)
        .map(numberedItems)
        .filter((items) => items.length > 0);

describe("CHECKLIST.md — what is left for a person to answer", () => {
    it("lists exactly the judgment lines and the assisted ones", () => {
        expect(numberedItems(read()).sort((a, b) => a - b)).toEqual(
            [...JUDGMENT, ...ASSISTED].sort((a, b) => a - b),
        );
    });

    it("keeps every remaining line on its original number", () => {
        // Not renumbered 1..11: past PRs and the post-mortem cite these by number, and a
        // renumbered list silently redirects every one of those citations. Ascending WITHIN
        // a section rather than across the whole page, because the page is grouped by the
        // kind of file a line is about — a rule added later belongs in its own section under
        // the next free number, not appended to the end to keep one global sequence.
        const items = numberedItems(read());
        expect(new Set(items).size).toBe(items.length);
        for (const section of sectionItems(read())) {
            expect(section).toEqual([...section].sort((a, b) => a - b));
        }
    });

    it("has no line the checker answers outright", () => {
        const left = numberedItems(read());
        const covered = automatedNumbers().filter((n) => !ASSISTED.includes(n));
        expect(covered.filter((n) => left.includes(n))).toEqual([]);
        expect(covered.length).toBeGreaterThan(0);
    });

    it("names every automated number, so nothing looks lost", () => {
        const text = read();
        const [automated] = text.match(/^Items .*$/m) ?? [];
        expect(automated).toBeDefined();

        // Written as ranges — the sentence has to stay readable — so the numbers are matched
        // against what those ranges expand to, not against a literal list.
        const spelled = new Set(
            [...automated.matchAll(/(\d+)(?:[–-](\d+))?/g)].flatMap(([, from, to]) =>
                Array.from(
                    { length: Number(to ?? from) - Number(from) + 1 },
                    (_, i) => Number(from) + i,
                ),
            ),
        );
        for (const n of automatedNumbers().filter((n) => !ASSISTED.includes(n))) {
            expect(spelled.has(n)).toBe(true);
        }
    });

    it("opens with the instruction to run the checker", () => {
        const text = read();
        expect(text.indexOf("npm run check")).toBeLessThan(text.search(/^1\. /m));
    });

    it("states the rule that an automatable line moves into the machine", () => {
        expect(read()).toMatch(/moves into the machine/);
    });
});
