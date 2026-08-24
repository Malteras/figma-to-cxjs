import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { changedSinceHead } from "./git-files.mjs";
import { check, rules } from "./index.mjs";
import { fixturePathsFor } from "./report.mjs";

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

        // Both fixtures are .tsx, which every code-shape rule applies to.
        for (const rule of rules) expect(coverage[rule.id], rule.id).toBe(2);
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
            expect(typeof rule.fixtures).toBe("string");
        }
    });

    it("gives every registered rule a fixture pair that actually fires and stays quiet", async () => {
        for (const rule of rules) {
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
