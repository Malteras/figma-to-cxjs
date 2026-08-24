import { describe, expect, it } from "vitest";

import {
    exitCodeFor,
    fixturePathsFor,
    formatReport,
    normalizePaths,
    selectCheckableFiles,
} from "./report.mjs";

const RULES = [{ id: "checklist-5", title: "suffix props silently no-op in this build" }];
const COVERED = { "checklist-5": 2 };

describe("selectCheckableFiles", () => {
    it("drops the fixtures, which are deliberately broken", () => {
        expect(
            selectCheckableFiles([
                "src/app/index.tsx",
                "tools/check/fixtures/suffix-props/bad.tsx",
            ]),
        ).toEqual(["src/app/index.tsx"]);
    });
});

describe("normalizePaths", () => {
    it("keeps a file that was named explicitly, fixtures included", () => {
        expect(normalizePaths(["tools/check/fixtures/suffix-props/bad.tsx"])).toEqual([
            "tools/check/fixtures/suffix-props/bad.tsx",
        ]);
    });

    it("dedupes and sorts, and drops entries that name nothing", () => {
        expect(normalizePaths(["src/b.tsx", "src/a.tsx", "src/b.tsx", "", "  "])).toEqual([
            "src/a.tsx",
            "src/b.tsx",
        ]);
    });

    it("does not trim, because a leading space is a legal part of a filename", () => {
        expect(normalizePaths([" spaced.tsx"])).toEqual([" spaced.tsx"]);
    });
});

describe("fixturePathsFor", () => {
    it("spells the fixture pair in one place, so the drop-list and the tests agree", () => {
        expect(fixturePathsFor({ fixtures: "suffix-props" })).toEqual({
            bad: "tools/check/fixtures/suffix-props/bad.tsx",
            good: "tools/check/fixtures/suffix-props/good.tsx",
        });
        expect(selectCheckableFiles([fixturePathsFor({ fixtures: "suffix-props" }).bad])).toEqual(
            [],
        );
    });
});

describe("formatReport", () => {
    it("names the rule and every offending file:line, not just a count", () => {
        const report = formatReport({
            files: ["src/a.tsx", "src/b.tsx"],
            rules: RULES,
            coverage: COVERED,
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

    it("says how many files a rule examined, so a clean pass is not a silent one", () => {
        const report = formatReport({
            files: ["src/a.tsx", "src/b.tsx", "src/c.scss"],
            rules: RULES,
            coverage: COVERED,
            findings: [],
        });

        expect(report).toMatch(/PASS/);
        expect(report).toContain("2 files");
    });

    it("reports what the rule examined, never what it might have examined", () => {
        // The rule applies to both files but reported reading one — an eslint rule silently
        // dropping a path its own ignore config matches looks exactly like this. The count
        // must follow the rule, not the file list.
        const report = formatReport({
            files: ["src/a.tsx", "src/b.tsx"],
            rules: RULES,
            coverage: { "checklist-5": 1 },
            findings: [],
        });

        expect(report).toContain("1 file ");
        expect(report).not.toContain("2 files");
    });

    it("says a rule was skipped rather than passed when it examined nothing", () => {
        const report = formatReport({
            files: ["src/only.scss"],
            rules: RULES,
            coverage: {},
            findings: [],
        });

        expect(report).toMatch(/SKIP/);
        expect(report).not.toMatch(/PASS/);
    });

    it("gives a rule no credit for a file that could not be read", () => {
        const report = formatReport({
            files: ["src/gone.tsx"],
            rules: RULES,
            coverage: {},
            findings: [
                { ruleId: "check-unreadable", file: "src/gone.tsx", line: 1, message: "not found" },
            ],
        });

        expect(report).not.toMatch(/PASS/);
        expect(report).toContain("check-unreadable");
        expect(report).toMatch(/1 failure/);
    });

    it("counts rules that ran and rules that were skipped, without inventing a ratio", () => {
        const report = formatReport({
            files: ["src/only.scss"],
            rules: RULES,
            coverage: {},
            findings: [],
        });

        expect(report).toContain("1 skipped");
        expect(report).not.toMatch(/of 0/);
    });

    it("says so when nothing changed", () => {
        expect(formatReport({ files: [], rules: RULES, findings: [], coverage: {} })).toMatch(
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

describe("the warning tier", () => {
    const WARN_RULES = [
        { id: "checklist-2", title: "a container holding exactly one child" },
        { id: "checklist-3", title: "the same class string written 3+ times" },
    ];

    it("prints WARN, not FAIL, for a finding whose severity is warning", () => {
        const report = formatReport({
            files: ["src/a.tsx"],
            rules: WARN_RULES,
            coverage: { "checklist-2": 1, "checklist-3": 1 },
            findings: [
                {
                    ruleId: "checklist-2",
                    file: "src/a.tsx",
                    line: 3,
                    message: "one child",
                    severity: "warning",
                },
            ],
        });

        expect(report).toMatch(/WARN {2}checklist-2/);
        expect(report).not.toMatch(/FAIL/);
    });

    it("still prints FAIL for a finding with no severity, the way every rule reported before the tier existed", () => {
        const report = formatReport({
            files: ["src/a.tsx"],
            rules: WARN_RULES,
            coverage: { "checklist-2": 1, "checklist-3": 1 },
            findings: [
                { ruleId: "checklist-3", file: "src/a.tsx", line: 5, message: "repeated" },
            ],
        });

        expect(report).toMatch(/FAIL {2}checklist-3/);
        expect(report).not.toMatch(/WARN/);
    });

    it("tallies warnings apart from failures, so the output says which kind fired", () => {
        const report = formatReport({
            files: ["src/a.tsx"],
            rules: WARN_RULES,
            coverage: { "checklist-2": 1, "checklist-3": 1 },
            findings: [
                {
                    ruleId: "checklist-2",
                    file: "src/a.tsx",
                    line: 3,
                    message: "one child",
                    severity: "warning",
                },
                { ruleId: "checklist-3", file: "src/a.tsx", line: 5, message: "repeated" },
            ],
        });

        expect(report).toContain("1 failure");
        expect(report).toContain("1 warning");
    });
});

describe("exitCodeFor with warnings", () => {
    it("stays zero on warnings alone — a warning that fails the build gets suppressed", () => {
        expect(exitCodeFor([{ ruleId: "checklist-2", severity: "warning" }])).toBe(0);
    });

    it("is non-zero the moment a failure joins the warnings", () => {
        expect(
            exitCodeFor([
                { ruleId: "checklist-2", severity: "warning" },
                { ruleId: "checklist-3" },
            ]),
        ).not.toBe(0);
    });
});

describe("the two modes in the report", () => {
    const CROSS = [
        { id: "checklist-20", title: "a selector nothing references", crossFile: true },
    ];

    it("says a cross-file rule stepped aside in single-file mode, not that it examined nothing", () => {
        const report = formatReport({
            files: ["src/a.scss"],
            rules: CROSS,
            coverage: {},
            findings: [],
            mode: "file",
        });

        expect(report).toMatch(/SKIP {2}checklist-20/);
        expect(report).toContain("whole-diff");
        expect(report).not.toContain("examined no file");
    });

    it("reports a cross-file rule normally in whole-diff mode", () => {
        const report = formatReport({
            files: ["src/a.scss"],
            rules: CROSS,
            coverage: { "checklist-20": 1 },
            findings: [],
            mode: "diff",
        });

        expect(report).toMatch(/PASS {2}checklist-20/);
        expect(report).not.toContain("whole-diff");
    });
});
