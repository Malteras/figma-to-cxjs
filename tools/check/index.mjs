import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { eslintRules } from "./rules/eslint.mjs";
import { scanRules } from "./rules/scan.mjs";
import { stylelintRules } from "./rules/stylelint.mjs";
import { typecheckRules } from "./rules/typecheck.mjs";

/** Every rule the checker knows about. A rule joins the run by being added here. */
export const rules = [...eslintRules, ...stylelintRules, ...scanRules, ...typecheckRules];

/**
 * The repo root, derived from this file's own location rather than from the process working
 * directory.
 *
 * Paths arrive relative to the repo root, because that is what `git` prints. Resolving them
 * against the cwd instead means a caller that runs from a subdirectory reads nothing, finds
 * nothing, and is told everything passed — and the edit-time hook has no guarantee about its
 * cwd at all.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** A path the checker was handed but could not read. Never silent: silence reads as a pass. */
const UNREADABLE = "check-unreadable";

/**
 * The gate: **changed files in, findings out.** A finding is a rule id, a file, a line and a
 * message.
 *
 * This is the only seam. `npm run check` prints the findings and sets the exit code, the
 * edit-time hook prints them for one file, and a CI job could call this unchanged. Behind it
 * a rule may shell out to eslint, to stylelint, to `tsc`, or run a text scan — callers must
 * not know which, because rules will migrate between those as the lint config grows and none
 * of that churn should reach a caller.
 *
 * Coverage comes back alongside the findings: how many files each rule **actually examined**,
 * reported by the rule itself. The report must never infer that from which files ought to
 * apply — eslint silently drops paths its own ignore config matches and returns no messages
 * for them, so an inferred count prints a pass for a file nothing ever read.
 *
 * A rule is handed the whole list it applies to rather than one file at a time, so a rule
 * that shells out to eslint can do it in one invocation instead of one per file.
 *
 * Async even though today's only rule is a text scan: eslint, stylelint and `tsc` are all
 * async, and the point of the seam is that swapping in one of those changes nothing here.
 *
 * Two modes, because one rule asks a question a single file cannot answer. In **whole-diff**
 * mode (the default) every rule runs, cross-file ones included: "is this CSS class
 * referenced anywhere" needs the whole tree, and the reference is usually in markup the diff
 * never touched. In **single-file** mode — what the edit-time hook uses when one file was
 * just written — the cross-file rules step aside rather than reporting every live class as
 * dead. Nothing else changes: the same rules read the same files the same way.
 *
 * A finding carries a `severity` of `"warning"` when its rule only lists candidates a person
 * must judge; a finding with no severity is a failure, and only failures reach the exit code.
 *
 * @param {string[]} files Repo-relative paths, as `git diff --name-only` prints them.
 * @param {{cwd?: string, mode?: "diff" | "file"}} [options] Root to resolve paths against
 *   (defaults to the repo root), and which mode to run in (defaults to whole-diff).
 * @returns {Promise<{findings: {ruleId: string, file: string, line: number, message: string, severity?: "warning"}[], coverage: Record<string, number>}>}
 */
export async function check(files, { cwd = ROOT, mode = "diff" } = {}) {
    const findings = [];
    const coverage = {};
    const readable = [];

    for (const file of files) {
        if (existsSync(path.resolve(cwd, file))) {
            readable.push(file);
            continue;
        }

        findings.push({
            ruleId: UNREADABLE,
            file,
            line: 1,
            message:
                "not found from the repo root — nothing was checked in it. A path the checker cannot read must not be reported as a pass.",
        });
    }

    for (const rule of rules) {
        if (rule.crossFile && mode === "file") continue;

        const applicable = readable.filter((file) => rule.appliesTo(file));
        if (applicable.length === 0) continue;

        const result = await rule.run(applicable, { root: cwd });

        findings.push(...result.findings);
        coverage[rule.id] = result.examined.length;
    }

    return { findings, coverage };
}
