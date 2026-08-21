import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { describe, expect, it } from "vitest";

import { check, rules } from "./index.mjs";

const BAD = "tools/check/fixtures/suffix-props/bad.tsx";
const GOOD = "tools/check/fixtures/suffix-props/good.tsx";
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CLI = "tools/check/cli.mjs";

describe("checklist-5 — suffix props", () => {
    it("fires on every suffix prop in the bad fixture, however it is spelled", async () => {
        const findings = await check([BAD]);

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

    it("steers to the typed accessor chain, not to a string binding", async () => {
        const [bind] = await check([BAD]);

        expect(bind.message).toContain("$m.");
        expect(bind.message).not.toMatch(/use the object form/);
    });

    it("stays quiet on the good fixture", async () => {
        expect(await check([GOOD])).toEqual([]);
    });

    it("stays quiet on a file it does not apply to", async () => {
        expect(await check(["tools/check/index.mjs", "src/index.scss"])).toEqual([]);
    });
});

describe("the seam", () => {
    it("reports nothing for an empty file list, the way a clean tree arrives", async () => {
        expect(await check([])).toEqual([]);
    });

    it("reports a path it cannot read instead of passing it in silence", async () => {
        const findings = await check(["src/not-a-real-file.tsx"]);

        expect(findings).toHaveLength(1);
        expect(findings[0].file).toBe("src/not-a-real-file.tsx");
        expect(findings[0].ruleId).not.toBe("checklist-5");
    });

    it("resolves paths from the repo root, whatever the process working directory is", async () => {
        const before = process.cwd();

        try {
            process.chdir(`${ROOT}src`);
            expect((await check([BAD])).length).toBeGreaterThan(0);
        } finally {
            process.chdir(before);
        }
    });

    it("registers every rule with the four keys the runner and the report rely on", () => {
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
            const bad = `tools/check/fixtures/${rule.fixtures}/bad.tsx`;
            const good = `tools/check/fixtures/${rule.fixtures}/good.tsx`;

            expect((await check([bad])).filter((f) => f.ruleId === rule.id).length).toBeGreaterThan(0);
            expect((await check([good])).filter((f) => f.ruleId === rule.id)).toEqual([]);
        }
    });
});

describe("the command", () => {
    it("exits 1 and names the findings, from any working directory", () => {
        const run = (cwd) => {
            try {
                execFileSync("node", [`${ROOT}${CLI}`, BAD], { cwd, encoding: "utf8" });
                return { status: 0, out: "" };
            } catch (error) {
                return { status: error.status, out: error.stdout };
            }
        };

        for (const cwd of [ROOT, `${ROOT}src`]) {
            const { status, out } = run(cwd);

            expect(status, `from ${cwd}`).toBe(1);
            expect(out, `from ${cwd}`).toContain(`${BAD}:15`);
        }
    });

    it("exits 2, not 1, when the tool itself cannot run — a break is not a violation", () => {
        try {
            execFileSync("node", [`${ROOT}${CLI}`], {
                cwd: ROOT,
                encoding: "utf8",
                env: { ...process.env, GIT_DIR: "definitely-not-a-git-dir" },
            });
            throw new Error("expected the command to fail");
        } catch (error) {
            expect(error.status).toBe(2);
        }
    });
});
