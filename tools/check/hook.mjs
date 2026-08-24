#!/usr/bin/env node
import path from "node:path";
import { fileURLToPath } from "node:url";

import { selectCheckableFiles } from "./report.mjs";

/**
 * The edit-time hook: after a file is written, check that one file and say what is wrong.
 *
 * This is the only part of the enforcement that does not depend on anybody remembering to
 * run anything. Everything else is an instruction, read by an agent that demonstrably skips
 * instructions while absorbed in the interesting half of a task.
 *
 * **It reports. It never refuses an edit.** It runs *after* the write, so there is no code
 * path here that could undo one even if it wanted to — and that is deliberate. A false
 * positive, or a rule firing halfway through a legitimate refactor, must not be able to
 * wedge a session; that failure mode costs more than the violations it would catch.
 *
 * Three exits, and each one talks to a different reader:
 *
 * - **0** nothing to say. A clean file, or a file no rule applies to, produces no output at
 *   all — a hook that speaks on every edit stops being read.
 * - **2** a rule fired. Claude Code hands this hook's stderr back to the agent as feedback
 *   it has to answer, which is the whole point.
 * - **1** the checker itself fell over. That goes to the **person**, not the agent: a broken
 *   tool is not a code problem, and nagging the agent about it on every edit teaches it to
 *   ignore the channel that carries the real findings.
 */
const ROOT = fileURLToPath(new URL("../../", import.meta.url));

/** What the rules have anything to say about. Everything else is skipped in silence. */
const CHECKED = [".tsx", ".ts", ".scss"];

/**
 * The file that was just written, as `git` would spell it — or `null` when there is nothing
 * to check.
 *
 * Null is the ordinary case, not an error: most tool calls are not edits, most edits are not
 * to a file a rule covers, and a hook that treated any of that as a problem would be noise.
 * A path outside the repo is null too — every rule resolves paths from the repo root, so a
 * file elsewhere would simply be reported as unreadable.
 *
 * The deliberately-broken fixtures are dropped here for the reason `npm run check` drops
 * them: they exist to fail, and reporting them says nothing anybody can act on.
 *
 * @param {{tool_input?: {file_path?: string}}} payload The JSON Claude Code writes to stdin.
 * @param {string} root Repo root to make the path relative to.
 * @returns {string | null} A repo-relative path, or null when nothing should be checked.
 */
export function fileFromPayload(payload, root) {
    const absolute = payload?.tool_input?.file_path;
    if (typeof absolute !== "string" || absolute === "") return null;
    if (!CHECKED.includes(path.extname(absolute))) return null;

    // Posix separators, because that is what git prints and what every rule matches against.
    const relative = path.relative(root, absolute).split(path.sep).join("/");
    if (relative === "" || relative.startsWith("../") || path.isAbsolute(relative)) return null;

    return selectCheckableFiles([relative])[0] ?? null;
}

/**
 * The findings, written for the agent that just made the edit — or `null` when nothing fired.
 *
 * Every offending `file:line` is named, because a count is not something anybody can act on,
 * and the rule id is named so the reader can go read the rule. Warnings are separated from
 * failures and labelled as candidates: a rule that only lists things worth a look must not
 * read as a defect, or the next real finding gets the same shrug.
 *
 * @param {{ruleId: string, file: string, line: number, message: string, severity?: string}[]} findings
 * @param {string} file The file that was just edited.
 */
export function hookMessage(findings, file) {
    if (findings.length === 0) return null;

    const failures = findings.filter((finding) => finding.severity !== "warning");
    const warnings = findings.filter((finding) => finding.severity === "warning");
    const lines = [`check: ${file} — the conventions checker found something.`];

    if (failures.length > 0) {
        lines.push("", "Fix these:");
        lines.push(...failures.map(asLine));
    }

    if (warnings.length > 0) {
        lines.push("", "Worth a look — these are candidates, not certainties. Judge each one:");
        lines.push(...warnings.map(asLine));
    }

    lines.push(
        "",
        "The edit was kept. Say what you are doing about each finding, then carry on — or say why it is a false positive.",
    );

    return lines.join("\n");
}

/**
 * One edit in, one thing to say out. Split from the process plumbing so it is testable
 * without spawning anything.
 *
 * The checker is injectable purely so a test can prove the falling-over path: nothing else
 * ever passes it.
 *
 * @param {object} payload The JSON Claude Code writes to stdin.
 * @param {{root?: string, check?: Function}} [options]
 * @returns {Promise<{exit: 0 | 1 | 2, forAgent: string | null, forUser: string | null}>}
 */
export async function runHook(payload, { root = ROOT, check: run } = {}) {
    const file = fileFromPayload(payload, root);
    if (file === null) return { exit: 0, forAgent: null, forUser: null };

    try {
        // Loaded here rather than at the top of the file, because loading it means loading
        // eslint, stylelint and the TypeScript compiler — a second and a half, spent before
        // this hook has even worked out whether it has anything to say. Most edits in a
        // session are to a file no rule covers, and those must cost nothing.
        const check = run ?? (await import("./index.mjs")).check;
        // Single-file mode: the cross-file rules step aside rather than reporting every live
        // class in the file as dead — and rather than typechecking the whole project after
        // every keystroke-sized edit.
        const { findings } = await check([file], { cwd: root, mode: "file" });
        const forAgent = hookMessage(findings, file);

        return forAgent === null
            ? { exit: 0, forAgent: null, forUser: null }
            : { exit: 2, forAgent, forUser: null };
    } catch (error) {
        return { exit: 1, forAgent: null, forUser: `check hook: could not run — ${error.message}` };
    }
}

const asLine = (finding) => `  ${finding.file}:${finding.line}  [${finding.ruleId}] ${finding.message}`;

/** Reads the whole of stdin. An empty stdin is a payload of nothing, which checks nothing. */
async function readStdin() {
    const chunks = [];
    for await (const chunk of process.stdin) chunks.push(chunk);
    return chunks.join("");
}

// Only when run as a program — importing this file (a test does) must not read stdin.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
    const raw = await readStdin();
    let payload = {};

    try {
        // The byte-order mark some shells prepend is invisible and makes JSON.parse fail on
        // a payload that is otherwise perfectly good.
        const text = raw.replace(/^\uFEFF/, "").trim();
        payload = text === "" ? {} : JSON.parse(text);
    } catch {
        // A payload this hook cannot read is the tool being broken, not the code — so it goes
        // to the person and the session carries on.
        console.error("check hook: could not run — stdin was not the expected JSON payload");
        process.exit(1);
    }

    const { exit, forAgent, forUser } = await runHook(payload);
    if (forAgent !== null) console.error(forAgent);
    if (forUser !== null) console.error(forUser);
    process.exit(exit);
}
