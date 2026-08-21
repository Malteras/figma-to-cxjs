#!/usr/bin/env node
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

import { check, rules } from "./index.mjs";
import { exitCodeFor, formatReport, normalizePaths, selectCheckableFiles } from "./report.mjs";

/**
 * `npm run check` — one caller of the checker, not the checker itself.
 *
 * Two modes. With no arguments it checks everything that differs from `HEAD`, which is what
 * a person running it before a commit wants. With paths as arguments it checks just those,
 * which is what the edit-time hook (#83) needs when one file was just written.
 *
 * Three exit codes, because a broken tool and broken code are different news for whatever
 * gates on this: **0** nothing fired, **1** a rule fired, **2** the checker itself could not
 * run. A hook or CI job that cannot tell 1 from 2 will eventually report a crash as a
 * clean bill of health, or the reverse.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

try {
    const argumentPaths = process.argv.slice(2);
    const files =
        argumentPaths.length > 0
            ? normalizePaths(argumentPaths)
            : selectCheckableFiles(changedSinceHead());

    const findings = await check(files);

    console.log(formatReport({ files, rules, findings }));
    process.exit(exitCodeFor(findings));
} catch (error) {
    console.error(`check: could not run — ${error.message}`);
    process.exit(2);
}

/**
 * Everything that differs from `HEAD` — staged, unstaged, and new files that git is not
 * tracking yet. A brand-new component is exactly the case worth catching, and it does not
 * appear in `git diff` at all until it is added, so untracked files are collected too.
 *
 * Deletions are filtered out: a file that is gone has nothing to check.
 */
function changedSinceHead() {
    return [
        ...git(["diff", "--name-only", "-z", "--diff-filter=d", "HEAD"]),
        ...git(["ls-files", "--others", "--exclude-standard", "-z"]),
    ];
}

/**
 * Always run against the repo root, and always NUL-separated.
 *
 * `-C` matters because `git ls-files` is scoped to the working directory and prints paths
 * relative to it, while `git diff` prints them relative to the repo root — run from a
 * subdirectory, the two disagree and most of the diff quietly disappears. `-z` matters
 * because git otherwise C-quotes any path with a non-ASCII character, and the quoted
 * spelling names no file on disk.
 */
function git(args) {
    return execFileSync("git", ["-C", ROOT, ...args], { encoding: "utf8" }).split("\0");
}
