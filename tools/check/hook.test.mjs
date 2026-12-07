import { rmSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

import { afterAll, describe, expect, it } from "vitest";

import { fileFromPayload, hookMessage, runHook } from "./hook.mjs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const CLEAN = "tools/check/fixtures/suffix-props/good.tsx";

/** A payload shaped like the one Claude Code writes to a PostToolUse hook's stdin. */
const edited = (absolutePath) => ({
    hook_event_name: "PostToolUse",
    tool_name: "Edit",
    tool_input: { file_path: absolutePath },
});

describe("fileFromPayload", () => {
    it("turns the absolute path the editor reports into the repo-relative one git prints", () => {
        expect(fileFromPayload(edited(`${ROOT}src/app/index.tsx`), ROOT)).toBe("src/app/index.tsx");
    });

    it("ignores a file the rules have nothing to say about", () => {
        expect(fileFromPayload(edited(`${ROOT}README.md`), ROOT)).toBeNull();
    });

    it("ignores a file outside the repo, which no rule can resolve", () => {
        expect(fileFromPayload(edited("/somewhere/else/thing.tsx"), ROOT)).toBeNull();
    });

    it("ignores the deliberately-broken fixtures, which are meant to fail", () => {
        expect(
            fileFromPayload(edited(`${ROOT}tools/check/fixtures/suffix-props/bad.tsx`), ROOT),
        ).toBeNull();
    });

    it("survives a payload with no path in it rather than throwing", () => {
        expect(fileFromPayload({ tool_name: "Bash" }, ROOT)).toBeNull();
    });
});

describe("hookMessage", () => {
    it("names every offending file:line, and says what to do about it", () => {
        const message = hookMessage(
            [
                {
                    ruleId: "checklist-5",
                    file: "src/a.tsx",
                    line: 15,
                    message: "`text-bind` never runs in this build",
                },
            ],
            "src/a.tsx",
        );

        expect(message).toContain("src/a.tsx:15");
        expect(message).toContain("checklist-5");
        expect(message).toContain("`text-bind` never runs in this build");
    });

    it("says which findings are advice, so a candidate does not read as a defect", () => {
        const message = hookMessage(
            [
                {
                    ruleId: "checklist-2",
                    file: "src/a.tsx",
                    line: 3,
                    message: "a container holding exactly one child",
                    severity: "warning",
                },
            ],
            "src/a.tsx",
        );

        expect(message).toMatch(/worth a look|candidate/i);
    });

    it("stays quiet when nothing fired", () => {
        expect(hookMessage([], "src/a.tsx")).toBeNull();
    });
});

/**
 * A real broken file has to exist on disk for the hook to have anything to read, and it has
 * to live inside the repo or no rule can resolve it. A **stylesheet** rather than a component
 * because it sits in the tree while the other test file is running: the typecheck rule reads
 * the whole project, and a deliberately-broken `.tsx` would fail somebody else's test.
 */
const SCRATCH = "src/hook-demo-scratch.scss";

afterAll(() => rmSync(`${ROOT}${SCRATCH}`, { force: true }));

describe("runHook", () => {
    it("says nothing at all about a clean file", async () => {
        expect(await runHook(edited(`${ROOT}${CLEAN}`), { root: ROOT })).toEqual({
            exit: 0,
            forAgent: null,
            forUser: null,
        });
    });

    it("says nothing about a file no rule applies to", async () => {
        expect(await runHook(edited(`${ROOT}README.md`), { root: ROOT })).toEqual({
            exit: 0,
            forAgent: null,
            forUser: null,
        });
    });

    it("reports a violation back to the agent, and never refuses the edit", async () => {
        writeFileSync(`${ROOT}${SCRATCH}`, ".hookdemo {\n    color: #333;\n}\n");

        const result = await runHook(edited(`${ROOT}${SCRATCH}`), { root: ROOT });

        // Exit 2 is how a PostToolUse hook hands its stderr to the agent. The edit has
        // already been written by then — there is no code path here that can undo one.
        expect(result.exit).toBe(2);
        expect(result.forAgent).toContain(`${SCRATCH}:2`);
        expect(result.forAgent).toContain("checklist-18");
        expect(result.forAgent).toContain("hardcoded hex colour");
    }, 60_000);

    it("tells the person, not the agent, when the checker itself falls over", async () => {
        const result = await runHook(edited(`${ROOT}src/app/index.tsx`), {
            root: ROOT,
            check: () => {
                throw new Error("eslint blew up");
            },
        });

        expect(result).toEqual({
            exit: 1,
            forAgent: null,
            forUser: "check hook: could not run — eslint blew up",
        });
    });
});
