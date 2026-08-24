#!/usr/bin/env node
import { fileURLToPath } from "node:url";

import { changedSinceHead } from "./git-files.mjs";
import { check, rules } from "./index.mjs";
import { exitCodeFor, formatReport, normalizePaths, selectCheckableFiles } from "./report.mjs";

/**
 * `npm run check` — one caller of the checker, not the checker itself.
 *
 * Two modes. With no arguments it checks everything that differs from `HEAD` — the whole-diff
 * mode, which is what a person running it before a commit wants, and the only mode where the
 * cross-file rules can answer their question. With paths as arguments it checks just those in
 * single-file mode, which is what the edit-time hook (#83) needs when one file was just
 * written; there the cross-file rules step aside and the report says so.
 *
 * Three exit codes, because broken code and a broken tool are different news for whatever
 * gates on this:
 *
 * - **0** nothing to report.
 * - **1** something is wrong with the code, or with the paths it was handed — a rule FAILED,
 *   or a named path could not be read. A warning never gets here: a warning that fails the
 *   run gets suppressed, and a suppressed warning stops being read at all.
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

    // Named paths are the hook asking about one file it just wrote; no arguments is a
    // person asking about the whole diff. The cross-file rules need the second: asked about
    // a single stylesheet they would report every live class in it as dead.
    const mode = argumentPaths.length > 0 ? "file" : "diff";
    const { findings, coverage } = await check(files, { mode });

    console.log(formatReport({ files, rules, findings, coverage, mode }));
    process.exit(exitCodeFor(findings));
} catch (error) {
    console.error(`check: could not run — ${error.message}`);
    process.exit(2);
}
