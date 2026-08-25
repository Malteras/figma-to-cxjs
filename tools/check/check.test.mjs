import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { changedSinceHead } from "./git-files.mjs";
import { check, rules } from "./index.mjs";
import { exitCodeFor, fixturePathsFor } from "./report.mjs";

const BAD = "tools/check/fixtures/suffix-props/bad.tsx";
const GOOD = "tools/check/fixtures/suffix-props/good.tsx";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CLI = `${ROOT}tools/check/cli.mjs`;

/** Spawned with the child's stderr discarded: git prints its whole usage block on failure. */
function runCli(args, { cwd = ROOT, env } = {}) {
    try {
        const out = execFileSync("node", [CLI, ...args], {
            cwd,
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"],
            env: env ? { ...process.env, ...env } : process.env,
        });
        return { status: 0, out };
    } catch (error) {
        return { status: error.status, out: error.stdout ?? "" };
    }
}

describe("checklist-5 — suffix props", () => {
    it("fires on every suffix prop in the bad fixture, however it is spelled", async () => {
        const { findings } = await check([BAD]);

        expect(findings.map((f) => `${f.line} ${f.message.match(/`([^`]+)`/)[1]}`)).toEqual([
            "15 text-bind",
            "16 text-tpl",
            "17 class-expr",
            "20 text-bind",
            "24 text-bind",
            "29 aria-label-bind",
        ]);
        expect(findings.every((f) => f.ruleId === "checklist-5")).toBe(true);
    });

    it("names the attribute that was actually written, not a stock one", async () => {
        const { findings } = await check([BAD]);

        expect(findings.at(-1).message).toContain("aria-label={$m.field}");
        expect(findings.at(-1).message).not.toContain("text={$m.field}");
    });

    it("steers to the typed accessor chain, not to a string binding", async () => {
        const { findings } = await check([BAD]);

        expect(findings[0].message).toContain("$m.");
        expect(findings[0].message).not.toMatch(/use the object form/);
    });

    it("stays quiet on the good fixture", async () => {
        expect((await check([GOOD])).findings).toEqual([]);
    });

    it("stays quiet on a file it does not apply to", async () => {
        const { findings, coverage } = await check(["tools/check/index.mjs", "src/index.scss"]);

        expect(findings).toEqual([]);
        expect(coverage["checklist-5"]).toBeUndefined();
    });
});

describe("the seam", () => {
    it("reports nothing for an empty file list, the way a clean tree arrives", async () => {
        expect((await check([])).findings).toEqual([]);
    });

    it("reports how many files each rule actually examined", async () => {
        const { coverage } = await check([BAD, GOOD]);

        // Both fixtures are .tsx; every rule that applies to .tsx must count both, and a
        // rule for another file kind (the SCSS ones) must count nothing at all.
        for (const rule of rules) {
            // The whole-project rule counts what the compiler read, which is the tree, not
            // the two files it was handed — its own tests pin that number down.
            if (rule.wholeProject) {
                expect(coverage[rule.id], rule.id).toBeGreaterThan(2);
                continue;
            }
            expect(coverage[rule.id], rule.id).toBe(rule.appliesTo(BAD) ? 2 : undefined);
        }
    });

    it("reports a path it cannot read instead of passing it in silence", async () => {
        const { findings, coverage } = await check(["src/not-a-real-file.tsx"]);

        expect(findings).toHaveLength(1);
        expect(findings[0].file).toBe("src/not-a-real-file.tsx");
        expect(findings[0].ruleId).not.toBe("checklist-5");
        expect(coverage["checklist-5"]).toBeUndefined();
    });

    it("resolves paths from the repo root, whatever the process working directory is", async () => {
        const before = process.cwd();

        try {
            process.chdir(`${ROOT}src`);
            expect((await check([BAD])).findings.length).toBeGreaterThan(0);
        } finally {
            process.chdir(before);
        }
    });

    it("registers every rule with the keys the runner and the report rely on", () => {
        for (const rule of rules) {
            expect(typeof rule.id).toBe("string");
            expect(typeof rule.title).toBe("string");
            expect(typeof rule.appliesTo).toBe("function");
            expect(typeof rule.run).toBe("function");
            // Every rule owes a fixture pair except one that reads the whole project: a
            // sample that fires that one would have to be a broken file inside the project,
            // which fails the run for everyone. `wholeProject` is how it says so, and its
            // own tests write the broken sample and delete it again.
            if (!rule.wholeProject) expect(typeof rule.fixtures).toBe("string");
        }
    });

    it("gives every registered rule a fixture pair that actually fires and stays quiet", async () => {
        for (const rule of rules.filter((rule) => !rule.wholeProject)) {
            const { bad, good } = fixturePathsFor(rule);

            const fired = (await check([bad])).findings.filter((f) => f.ruleId === rule.id);
            // A good fixture must be clean outright, not merely quiet on its own rule — a
            // "good" example that trips a neighbouring rule teaches the violation it shows.
            const quiet = (await check([good])).findings;

            expect(fired.length, `${rule.id} on ${bad}`).toBeGreaterThan(0);
            expect(quiet, `${rule.id} on ${good}`).toEqual([]);
        }
    });
});

describe("the eslint layer", () => {
    it("reports a parse error on EVERY call, not only the first in the process", async () => {
        // A persistent caller (the edit-time hook) calls check() repeatedly. A parse error
        // claimed once per process would report the still-broken file as passing from the
        // second call on — the silent false pass this checker exists to prevent.
        const scratch = "tools/check/fixtures/parse-error.scratch.tsx";
        writeFileSync(path.join(ROOT, scratch), "export const broken = <div\n");

        try {
            for (const attempt of [1, 2]) {
                const { findings } = await check([scratch]);

                expect(
                    findings.filter((f) => f.ruleId === "check-eslint-parse"),
                    `call ${attempt}`,
                ).toHaveLength(1);
            }
        } finally {
            rmSync(path.join(ROOT, scratch));
        }
    });

    it("uses the stock rules for prefer-const and import type, not hand-written ones", async () => {
        const config = (await import("../../eslint.config.mjs")).default;
        const rules = Object.assign({}, ...config.map((entry) => entry.rules ?? {}));

        expect(rules["prefer-const"]).toBeDefined();
        expect(rules["@typescript-eslint/consistent-type-imports"]).toEqual([
            "error",
            { prefer: "no-type-imports" },
        ]);
    });

    it("carries no rule about cx/ui versus cx/widgets imports", async () => {
        const config = (await import("../../eslint.config.mjs")).default;
        // Only the rules sections — the plugin objects are circular and irrelevant here.
        const spelled = JSON.stringify(config.map((entry) => entry.rules ?? {}));

        expect(spelled).not.toMatch(/cx\/(ui|widgets)/);
        expect(spelled).not.toContain("no-restricted-imports");
    });
});

describe("the stylelint layer", () => {
    it("routes px and hex to the one checklist line they share", async () => {
        const { findings } = await check(["tools/check/fixtures/scss-hardcoded-values/bad.scss"]);

        // padding: 12px / border: 1px + #e4e4e7 / color: #333 — four hardcoded values.
        expect(findings).toHaveLength(4);
        expect(findings.every((f) => f.ruleId === "checklist-18")).toBe(true);
        // The checker prints checklist ids; stylelint's own "(rule-name)" suffix is noise.
        expect(findings.every((f) => !f.message.includes("(color-no-hex)")), findings[0].message).toBe(true);
    });

    it("does not fire on a px or hex inside a // comment, the way the greps sed them away", async () => {
        // The good fixture spells out `// padding: 12px` and `// border: … #e4e4e7`.
        const { findings } = await check([
            "tools/check/fixtures/scss-hardcoded-values/good.scss",
        ]);

        expect(findings).toEqual([]);
    });

    it("names the over-precise rem value and says to report the difference", async () => {
        const { findings } = await check(["tools/check/fixtures/scss-rem-precision/bad.scss"]);

        // 18.6875rem, 1.125rem, and 0.4375REM — unit case must not matter.
        expect(findings.map((f) => f.ruleId)).toEqual([
            "checklist-19",
            "checklist-19",
            "checklist-19",
        ]);
        expect(findings[0].message).toContain("18.6875rem");
        expect(findings[0].message).toContain("designer");
        expect(findings.at(-1).message).toContain("0.4375REM");
    });

    it("resolves &-nesting the way Sass will, so a nested bad name fires too", async () => {
        // `.navbar { &-item {} }` compiles to `.navbar-item` — a dashed block name. A
        // checker that only reads flat selectors reports the repo's dominant SCSS shape
        // as clean without ever checking it.
        const { findings } = await check(["tools/check/fixtures/scss-class-naming/bad.scss"]);
        const messages = findings.map((f) => f.message).join("\n");

        expect(messages).toContain("navbar-item");
        expect(messages).toContain("navbar--subtle");
    });

    it("reports a parse error on EVERY call, not only the first in the process", async () => {
        // Same contract as the eslint layer: a persistent caller must see the still-broken
        // file fail on the second call too, never a silent pass.
        const scratch = "tools/check/fixtures/parse-error.scratch.scss";
        writeFileSync(path.join(ROOT, scratch), ".broken {\n");

        try {
            for (const attempt of [1, 2]) {
                const { findings } = await check([scratch]);

                expect(
                    findings.filter((f) => f.ruleId === "check-stylelint-parse"),
                    `call ${attempt}`,
                ).toHaveLength(1);
            }
        } finally {
            rmSync(path.join(ROOT, scratch));
        }
    });
});

describe("collecting the diff", () => {
    let repo;

    beforeAll(() => {
        repo = mkdtempSync(path.join(tmpdir(), "check-git-"));
        const git = (...args) => execFileSync("git", ["-C", repo, ...args], { stdio: "ignore" });

        git("init", "-q");
        git("config", "user.email", "t@t");
        git("config", "user.name", "t");
        writeFileSync(path.join(repo, "tracked.tsx"), "export const A = 1;\n");
        git("add", ".");
        git("commit", "-qm", "first");

        // One of each kind the collector must find, from a subdirectory it must not be
        // scoped to, including a name git would C-quote without `-z`.
        writeFileSync(path.join(repo, "tracked.tsx"), "export const A = 2;\n");
        mkdirSync(path.join(repo, "nested"));
        writeFileSync(path.join(repo, "nested", "brand new.tsx"), "export const B = 1;\n");
        writeFileSync(path.join(repo, "nested", "wär d.tsx"), "export const C = 1;\n");
    });

    afterAll(() => rmSync(repo, { recursive: true, force: true }));

    it("finds the edited file, the untracked ones, and paths git would quote", () => {
        expect(changedSinceHead(repo).filter(Boolean).sort()).toEqual([
            "nested/brand new.tsx",
            "nested/wär d.tsx",
            "tracked.tsx",
        ]);
    });

    it("drops a deleted file, which has nothing to check", () => {
        rmSync(path.join(repo, "tracked.tsx"));

        expect(changedSinceHead(repo)).not.toContain("tracked.tsx");
    });
});

describe("the command", () => {
    it("exits 1 and names the findings, from any working directory", () => {
        for (const cwd of [ROOT, `${ROOT}src`]) {
            const { status, out } = runCli([BAD], { cwd });

            expect(status, `from ${cwd}`).toBe(1);
            expect(out, `from ${cwd}`).toContain(`${BAD}:15`);
        }
    });

    it("exits 2 when handed an argument that names no usable path", () => {
        for (const argument of ["", "   "]) {
            expect(runCli([argument]).status, JSON.stringify(argument)).toBe(2);
        }
    });

    it("exits 2, not 1, when the tool itself cannot run — a break is not a violation", () => {
        expect(runCli([], { env: { GIT_DIR: "definitely-not-a-git-dir" } }).status).toBe(2);
    });
});

describe("checklist-3 — the same class string written 3+ times", () => {
    const BAD3 = "tools/check/fixtures/repeated-class-strings/bad.tsx";

    it("fires once per repeated string, at its first occurrence, as a failure", async () => {
        const { findings } = await check([BAD3]);
        const hits = findings.filter((f) => f.ruleId === "checklist-3");

        expect(hits).toHaveLength(1);
        expect(hits[0].line).toBe(8);
        expect(hits[0].severity).not.toBe("warning");
    });

    it("names the string and the count, and says where the styling belongs", async () => {
        const { findings } = await check([BAD3]);
        const hit = findings.find((f) => f.ruleId === "checklist-3");

        expect(hit.message).toContain("device_row flex gap-2");
        expect(hit.message).toContain("4 times");
        expect(hit.message).toContain("component");
    });

    it("counts class and className spellings of the same string together", async () => {
        // The bad fixture reaches four copies only if the `className` spelling counts too.
        const { findings } = await check([BAD3]);

        expect(findings.find((f) => f.ruleId === "checklist-3").message).toContain("4 times");
    });
});

describe("checklist-21 — widget-class selectors inside theme/maps/", () => {
    const BAD21 = "tools/check/fixtures/maps-widget-selector/bad.scss";
    const rule21 = () => rules.find((rule) => rule.id === "checklist-21");

    it("fires on each .cxb-/.cxe- selector as a failure, and points at overrides/", async () => {
        const { findings } = await check([BAD21]);
        const hits = findings.filter((f) => f.ruleId === "checklist-21");

        expect(hits.map((f) => f.line)).toEqual([3, 7]);
        expect(hits.every((f) => f.severity !== "warning")).toBe(true);
        expect(hits[0].message).toContain("overrides");
    });

    it("scopes itself to theme/maps/ — an ordinary component stylesheet is not its business", () => {
        expect(rule21().appliesTo("src/theme/maps/button.scss")).toBe(true);
        expect(rule21().appliesTo("src/theme/overrides/button.scss")).toBe(false);
        expect(rule21().appliesTo("src/components/card/index.scss")).toBe(false);
    });
});

describe("checklist-2 — a container holding exactly one child", () => {
    const BAD2 = "tools/check/fixtures/single-child-wrapper/bad.tsx";
    const GOOD2 = "tools/check/fixtures/single-child-wrapper/good.tsx";

    it("lists each single-child wrapper as a warning, never a failure", async () => {
        const { findings } = await check([BAD2]);
        const hits = findings.filter((f) => f.ruleId === "checklist-2");

        expect(hits).toHaveLength(2);
        expect(hits.every((f) => f.severity === "warning")).toBe(true);
    });

    it("does not warn on the spacer div between siblings — it wraps nothing", async () => {
        // The good fixture spells out `<div class="flex-1 ml-auto" />` among siblings.
        const { findings } = await check([GOOD2]);

        expect(findings.filter((f) => f.ruleId === "checklist-2")).toEqual([]);
    });

    it("leaves the div around a Repeater alone — the class has nowhere else to land", async () => {
        const { findings } = await check([GOOD2]);

        expect(findings).toEqual([]);
    });
});

describe("checklist-4 — a flex-child utility whose parent is not a flex container", () => {
    const BAD4 = "tools/check/fixtures/stranded-flex-child/bad.tsx";
    const GOOD4 = "tools/check/fixtures/stranded-flex-child/good.tsx";

    it("lists each stranded utility as a warning, naming the utility", async () => {
        const { findings } = await check([BAD4]);
        const hits = findings.filter((f) => f.ruleId === "checklist-4");

        expect(hits).toHaveLength(2);
        expect(hits.every((f) => f.severity === "warning")).toBe(true);
        expect(hits[0].message).toContain("flex-1");
        expect(hits[1].message).toContain("shrink-0");
    });

    it("stays quiet under a real flex parent, on the spacer, and where the parent is unknowable", async () => {
        expect((await check([GOOD4])).findings).toEqual([]);
    });
});

describe("checklist-13 — an exported symbol with no JSDoc", () => {
    const BAD13 = "tools/check/fixtures/missing-jsdoc/bad.tsx";

    it("lists each undocumented export as a warning, naming the symbol", async () => {
        const { findings } = await check([BAD13]);
        const hits = findings.filter((f) => f.ruleId === "checklist-13");

        expect(hits).toHaveLength(2);
        expect(hits.every((f) => f.severity === "warning")).toBe(true);
        expect(hits[0].message).toContain("Bad");
        expect(hits[1].message).toContain("badHelper");
    });

    it("says the verdict is the diff's — only what this diff created or refactored owes a JSDoc", async () => {
        const { findings } = await check([BAD13]);

        expect(findings.find((f) => f.ruleId === "checklist-13").message).toMatch(
            /created or refactored/,
        );
    });
});

describe("checklist-20 — a selector with no apparent reference in any .tsx", () => {
    const BAD20 = "tools/check/fixtures/unreferenced-selector/bad.scss";
    const GOOD20 = "tools/check/fixtures/unreferenced-selector/good.scss";

    it("lists each unreferenced class as a warning, resolving &-nesting the way Sass will", async () => {
        const { findings } = await check([BAD20]);
        const hits = findings.filter((f) => f.ruleId === "checklist-20");

        expect(hits.every((f) => f.severity === "warning")).toBe(true);
        const messages = hits.map((f) => f.message).join(" | ");
        expect(messages).toContain("orphanwidget");
        expect(messages).toContain("orphanwidget_caption");
    });

    it("stays quiet on a class a .tsx references, and on a cx-owned class we never write", async () => {
        expect((await check([GOOD20])).findings).toEqual([]);
    });

    it("runs in whole-diff mode and not in single-file mode — the lookup needs the whole tree", async () => {
        const wholeDiff = await check([BAD20], { mode: "diff" });
        const singleFile = await check([BAD20], { mode: "file" });

        expect(wholeDiff.findings.some((f) => f.ruleId === "checklist-20")).toBe(true);
        expect(singleFile.findings.some((f) => f.ruleId === "checklist-20")).toBe(false);
        expect(singleFile.coverage["checklist-20"]).toBeUndefined();
    });

    it("leaves the single-file rules running in single-file mode", async () => {
        const { coverage } = await check([BAD20], { mode: "file" });

        // The other SCSS rules still read the file; only the cross-file one steps aside.
        expect(coverage["checklist-18"]).toBe(1);
    });
});

describe("the command's two modes", () => {
    const BAD20 = "tools/check/fixtures/unreferenced-selector/bad.scss";

    it("named paths run in single-file mode, where the cross-file rule steps aside", () => {
        const { status, out } = runCli([BAD20]);

        expect(out).toContain("whole-diff");
        expect(out).not.toContain("orphanwidget");
        // Nothing here fails, and a warning must never set the exit code.
        expect(status).toBe(0);
    });

    it("exits 0 on warnings alone, and says a warning is what fired", () => {
        const { status, out } = runCli([
            "tools/check/fixtures/single-child-wrapper/bad.tsx",
        ]);

        expect(status).toBe(0);
        expect(out).toMatch(/WARN {2}checklist-2/);
        expect(out).toContain("warning");
    });

    it("still exits 1 when a failure joins the warnings", () => {
        const { status, out } = runCli([
            "tools/check/fixtures/single-child-wrapper/bad.tsx",
            "tools/check/fixtures/repeated-class-strings/bad.tsx",
        ]);

        expect(status).toBe(1);
        expect(out).toMatch(/FAIL {2}checklist-3/);
        expect(out).toMatch(/WARN {2}checklist-2/);
    });
});

describe("checklist-24 — a declaration in a mod that repeats its base", () => {
    const BAD24 = "tools/check/fixtures/mod-repeats-base/bad.scss";
    const GOOD24 = "tools/check/fixtures/mod-repeats-base/good.scss";

    it("lists each repeated declaration as a warning, naming the property", async () => {
        const { findings } = await check([BAD24]);
        const hits = findings.filter((f) => f.ruleId === "checklist-24");

        expect(hits).toHaveLength(2);
        expect(hits.every((f) => f.severity === "warning")).toBe(true);
        expect(hits.map((f) => f.message).join(" | ")).toContain("display");
        expect(hits.map((f) => f.message).join(" | ")).toContain("opacity");
    });

    it("leaves a child-element rule alone — a different element inherits nothing automatically", async () => {
        const { findings } = await check([BAD24]);
        const hits = findings.filter((f) => f.ruleId === "checklist-24");

        // `.btn_icon { display: block }` repeats the base's value on purpose.
        expect(hits.map((f) => f.line)).toEqual([9, 14]);
    });

    it("stays quiet where every mod holds only what differs", async () => {
        expect((await check([GOOD24])).findings).toEqual([]);
    });
});

describe("typecheck — the TypeScript compiler over the whole project", () => {
    // A file inside `src/`, because that is what the project's tsconfig covers. The
    // fixtures directory cannot hold this one: a sample that fires this rule has to be a
    // broken file inside the project, and a broken file inside the project fails the run
    // for everyone. So the sample is written, used and deleted inside the test.
    const SCRATCH = "src/typecheck.scratch.ts";
    const BROKEN = 'export const wrong: number = "definitely not a number";\n';

    /** Writes the broken sample, runs `body`, and deletes it however `body` ends. */
    async function withBrokenFile(body) {
        writeFileSync(path.join(ROOT, SCRATCH), BROKEN);
        try {
            return await body();
        } finally {
            rmSync(path.join(ROOT, SCRATCH));
        }
    }

    it("reports a type error as a file, a line and a message, like every other rule", async () => {
        const finding = await withBrokenFile(async () => {
            const { findings } = await check([SCRATCH]);
            return findings.find((f) => f.ruleId === "typecheck");
        });

        expect(finding).toBeDefined();
        expect(finding.file).toBe(SCRATCH);
        expect(finding.line).toBe(1);
        expect(finding.message).toContain("TS2322");
        expect(finding.message).toContain("not assignable");
    });

    it("makes the run fail — a type error is a failure, never advice", async () => {
        const findings = await withBrokenFile(async () => (await check([SCRATCH])).findings);

        expect(findings.filter((f) => f.ruleId === "typecheck")[0].severity).toBeUndefined();
        expect(exitCodeFor(findings)).toBe(1);
    });

    it("reports a broken file the diff never touched — that is the point of whole-project", async () => {
        // The whole reason the scope is the project and not the diff: an edit to one file
        // can break the types in another that the diff never mentions, and a diff-scoped
        // run would report that as clean.
        const findings = await withBrokenFile(async () =>
            (await check(["src/index.tsx"])).findings.filter((f) => f.ruleId === "typecheck"),
        );

        expect(findings).toHaveLength(1);
        expect(findings[0].file).toBe(SCRATCH);
    });

    it("counts the files the compiler actually read, not the ones it was handed", async () => {
        const { coverage } = await check(["src/index.tsx"]);

        expect(coverage.typecheck).toBeGreaterThan(1);
    });

    it("stays quiet on a clean tree, deliberately-broken fixtures and all", async () => {
        // Nine of the fixtures do not typecheck on purpose — they are samples of code the
        // other rules must catch. tsconfig excludes them, so they never reach this rule.
        const { findings } = await check(["src/index.tsx"]);

        expect(findings.filter((f) => f.ruleId === "typecheck")).toEqual([]);
        expect(exitCodeFor(findings)).toBe(0);
    });

    it("steps aside in single-file mode, where its whole-program answer is not wanted", async () => {
        const { coverage } = await withBrokenFile(async () => check([SCRATCH], { mode: "file" }));

        expect(coverage.typecheck).toBeUndefined();
    });

    it("does not run at all when nothing typed changed", async () => {
        const { coverage } = await check(["src/index.scss"]);

        expect(coverage.typecheck).toBeUndefined();
    });

    it("runs when the compiler's own configuration changed, which decides what typechecks", async () => {
        const { coverage } = await check(["tsconfig.json"]);

        expect(coverage.typecheck).toBeGreaterThan(1);
    });
});

describe("checklist-29 — two pieces tagged into one named hole", () => {
    const BAD_HOLE = "tools/check/fixtures/duplicate-put-into/bad.tsx";
    const GOOD_HOLE = "tools/check/fixtures/duplicate-put-into/good.tsx";

    it("reports one candidate per repeated hole name, at its first claim", async () => {
        const { findings } = await check([BAD_HOLE]);
        const mine = findings.filter((f) => f.ruleId === "checklist-29");

        // One report per name, not per claim: one hole is one problem with one fix.
        expect(mine.map((f) => f.line)).toEqual([11, 14]);
        expect(mine[0].message).toContain("contentName.body");
        expect(mine[0].message).toContain("3");
        expect(mine[1].message).toContain("heading");
    });

    it("is a warning, so a deliberate repeat never fails the run", async () => {
        // `src/components/section/index.tsx` writes `putInto="header"` three times, in three
        // mutually exclusive branches. Only a person can tell that apart from R5's bug.
        const { findings } = await check([BAD_HOLE]);

        expect(
            findings.filter((f) => f.ruleId === "checklist-29").every((f) => f.severity === "warning"),
        ).toBe(true);
        expect(exitCodeFor(findings)).toBe(0);
    });

    it("stays quiet when each hole is claimed once", async () => {
        expect((await check([GOOD_HOLE])).findings).toEqual([]);
    });
});
