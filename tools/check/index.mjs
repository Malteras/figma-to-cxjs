import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { noSuffixProps } from "./rules/no-suffix-props.mjs";

/**
 * The gate: **changed files in, findings out.** A finding is a rule id, a file, a line and
 * a message.
 *
 * This is the only seam. `npm run check` prints the findings and sets the exit code, the
 * edit-time hook prints them for one file, and a CI job could call the same function
 * unchanged. Behind it a rule may shell out to eslint, to stylelint, to `tsc`, or run a
 * text scan — callers must not know which, because rules will migrate between those as the
 * lint config grows and none of that churn should reach a caller.
 */
export const rules = [noSuffixProps];

/**
 * The repo root, derived from this file's own location rather than from the process's
 * working directory.
 *
 * Paths arrive relative to the repo root, because that is what `git` prints. Resolving them
 * against the cwd instead means a caller that runs from a subdirectory reads nothing, finds
 * nothing, and is told everything passed — and the edit-time hook has no guarantee about
 * its cwd at all.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** A path the checker was handed but could not read. Never silent: silence reads as a pass. */
const UNREADABLE = "check-unreadable";

/**
 * Runs every rule that applies to at least one of `files`.
 *
 * A rule is handed the whole list it applies to rather than one file at a time, so a rule
 * that shells out to eslint can do it in a single invocation instead of one per file.
 *
 * Async even though today's only rule is a text scan: eslint, stylelint and `tsc` are all
 * async, and the point of the seam is that swapping in one of those changes nothing here.
 *
 * @param {string[]} files Repo-relative paths, as `git diff --name-only` prints them.
 * @param {{cwd?: string}} [options] Root to resolve paths against; defaults to the repo root.
 * @returns {Promise<{ruleId: string, file: string, line: number, message: string}[]>}
 */
export async function check(files, { cwd = ROOT } = {}) {
    const findings = [];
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
            message: `not found from the repo root — nothing was checked in it. A path the checker cannot read must not be reported as a pass.`,
        });
    }

    for (const rule of rules) {
        const applicable = readable.filter((file) => rule.appliesTo(file));
        if (applicable.length === 0) continue;

        findings.push(...(await rule.run(applicable, { root: cwd })));
    }

    return findings;
}
