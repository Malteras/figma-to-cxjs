import { describe, expect, it } from "vitest";

import {
    exitCodeFor,
    formatReport,
    normalizePaths,
    selectCheckableFiles,
} from "./report.mjs";

const RULES = [
    {
        id: "checklist-5",
        title: "suffix props silently no-op in this build",
        appliesTo: (file) => file.endsWith(".tsx"),
    },
];

describe("selectCheckableFiles", () => {
    it("drops the fixtures, which are deliberately broken", () => {
        expect(
            selectCheckableFiles([
                "src/app/index.tsx",
                "tools/check/fixtures/suffix-props/bad.tsx",
            ]),
        ).toEqual(["src/app/index.tsx"]);
    });

    it("dedupes a file that is both staged and edited again, and sorts", () => {
        expect(selectCheckableFiles(["src/b.tsx", "src/a.tsx", "src/b.tsx", ""])).toEqual([
            "src/a.tsx",
            "src/b.tsx",
        ]);
    });
});

describe("normalizePaths", () => {
    it("keeps a file that was named explicitly, fixtures included", () => {
        expect(normalizePaths(["tools/check/fixtures/suffix-props/bad.tsx"])).toEqual([
            "tools/check/fixtures/suffix-props/bad.tsx",
        ]);
    });

    it("dedupes and sorts, and leaves a path exactly as it was given", () => {
        expect(normalizePaths(["src/b.tsx", "src/a.tsx", "src/b.tsx", "", "  "])).toEqual([
            "src/a.tsx",
            "src/b.tsx",
        ]);
    });

    it("does not trim, because a leading space is a legal part of a filename", () => {
        expect(normalizePaths([" spaced.tsx"])).toEqual([" spaced.tsx"]);
    });
});

describe("formatReport", () => {
    it("names the rule and every offending file:line, not just a count", () => {
        const report = formatReport({
            files: ["src/a.tsx", "src/b.tsx"],
            rules: RULES,
            findings: [
                { ruleId: "checklist-5", file: "src/a.tsx", line: 11, message: "no-op prop" },
                { ruleId: "checklist-5", file: "src/b.tsx", line: 4, message: "no-op prop" },
            ],
        });

        expect(report).toContain("checklist-5");
        expect(report).toContain("suffix props silently no-op in this build");
        expect(report).toContain("src/a.tsx:11");
        expect(report).toContain("src/b.tsx:4");
        expect(report).toContain("no-op prop");
    });

    it("says a rule passed rather than staying silent about it", () => {
        const report = formatReport({ files: ["src/a.tsx"], rules: RULES, findings: [] });

        expect(report).toContain("checklist-5");
        expect(report).toMatch(/pass/i);
    });

    it("says how many files a rule actually looked at, so a clean pass is not a silent one", () => {
        const report = formatReport({
            files: ["src/a.tsx", "src/b.tsx", "src/c.scss"],
            rules: RULES,
            findings: [],
        });

        expect(report).toMatch(/PASS/);
        expect(report).toContain("2 files");
    });

    it("says a rule was skipped rather than passed when no changed file applies to it", () => {
        const report = formatReport({ files: ["src/only.scss"], rules: RULES, findings: [] });

        expect(report).toMatch(/SKIP/);
        expect(report).not.toMatch(/PASS/);
    });

    it("gives a rule no credit for a file that could not be read", () => {
        const report = formatReport({
            files: ["src/gone.tsx"],
            rules: RULES,
            findings: [
                {
                    ruleId: "check-unreadable",
                    file: "src/gone.tsx",
                    line: 1,
                    message: "not found",
                },
            ],
        });

        expect(report).not.toMatch(/PASS/);
        expect(report).toContain("check-unreadable");
        expect(report).toMatch(/1 finding/);
    });

    it("counts rules that ran and rules that were skipped, without inventing a ratio", () => {
        const report = formatReport({ files: ["src/only.scss"], rules: RULES, findings: [] });

        expect(report).toContain("1 skipped");
        expect(report).not.toMatch(/of 0/);
    });

    it("says so when nothing changed", () => {
        expect(formatReport({ files: [], rules: RULES, findings: [] })).toMatch(
            /no changed files/i,
        );
    });
});

describe("exitCodeFor", () => {
    it("is non-zero when a rule fired, so a hook or CI job can gate on it", () => {
        expect(exitCodeFor([{ ruleId: "checklist-5" }])).not.toBe(0);
    });

    it("is zero when nothing fired", () => {
        expect(exitCodeFor([])).toBe(0);
    });
});
