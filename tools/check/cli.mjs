#!/usr/bin/env node
import { fileURLToPath } from "node:url";

import { changedSinceHead } from "./git-files.mjs";
import { check, rules } from "./index.mjs";
import { exitCodeFor, formatReport, normalizePaths, selectCheckableFiles } from "./report.mjs";

/**
 * `npm run check` — one caller of the checker, not the checker itself.
 *
 * Two modes. With no arguments it checks everything that differs from `HEAD`, which is what a
 * person running it before a commit wants. With paths as arguments it checks just those,
 * which is what the edit-time hook (#83) needs when one file was just written.
 *
 * Three exit codes, because broken code and a broken tool are different news for whatever
 * gates on this:
 *
 * - **0** nothing to report.
 * - **1** something is wrong with the code, or with the paths it was handed — a rule fired,
 *   or a named path could not be read.
 * - **2** the checker itself could not run: git failed, or it was given arguments that name
 *   no usable path.
 *
 * A hook that cannot tell 1 from 2 will eventually report a crash as a clean bill of health.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

try {
    const argumentPaths = process.argv.slice(2);
    const files =
        argumentPaths.length > 0
            ? normalizePaths(argumentPaths)
            : selectCheckableFiles(changedSinceHead(ROOT));

    // Being asked about something and checking nothing is the one outcome that must never
    // read as success. A hook whose path variable came out empty is the ordinary failure, and
    // "no changed files to check" plus exit 0 would hand it a clean bill of health.
    if (argumentPaths.length > 0 && files.length === 0) {
        throw new Error(
            `given ${argumentPaths.length} argument(s) but none names a usable path — nothing was checked`,
        );
    }

    const { findings, coverage } = await check(files);

    console.log(formatReport({ files, rules, findings, coverage }));
    process.exit(exitCodeFor(findings));
} catch (error) {
    console.error(`check: could not run — ${error.message}`);
    process.exit(2);
}
