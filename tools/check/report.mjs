/**
 * Turning findings into something a person reads, and into an exit code.
 *
 * Kept apart from the checker itself so both are testable without spawning a process:
 * the checker answers "what is wrong", this answers "how it is said" and "does the run
 * fail". `cli.mjs` is the only place the two are wired together.
 */

/** Deliberately-broken sample files live here; they exist to be caught by a test. */
const FIXTURES = "tools/check/fixtures/";

/**
 * Tidies a list of paths: drops blank entries and dedupes a file that is both staged and
 * edited again, then sorts so the output is stable.
 *
 * Used directly for paths a caller named explicitly — if someone asks about a specific
 * file, that file gets checked, whatever it is. Paths are never trimmed: a leading or
 * trailing space is a legal part of a filename, and silently rewriting a path is how a file
 * stops being checked without anyone noticing.
 */
export function normalizePaths(paths) {
    return [...new Set(paths.filter((path) => path.trim() !== ""))].sort();
}

/**
 * The same, plus the fixtures dropped — for a list that came out of `git`, where a
 * deliberately-broken sample file appearing in the diff must not fail the run.
 *
 * @param {string[]} paths Lines as `git diff --name-only` prints them.
 */
export function selectCheckableFiles(paths) {
    return normalizePaths(paths).filter((path) => !path.startsWith(FIXTURES));
}

/**
 * One line per rule, and the line says **how many files that rule actually looked at**.
 *
 * A rule that quietly matches nothing is the failure mode this whole exercise exists to
 * prevent, and a bare `PASS` cannot tell "read forty files and found nothing" apart from
 * "read none". So a rule with no applicable file among the changed ones reports `SKIP` and
 * says why, never `PASS`. Each finding then gets its own `file:line` line, because a count
 * is not something a person can act on.
 *
 * Findings whose rule id is not in `rules` are printed too, under their own heading. The
 * checker reports a path it could not read that way, and a finding that no heading claimed
 * would otherwise vanish from the output while still failing the run — the most confusing
 * outcome available.
 *
 * @param {{files: string[], rules: {id: string, title: string, appliesTo?: (file: string) => boolean}[], findings: {ruleId: string, file: string, line: number, message: string}[]}} run
 */
export function formatReport({ files, rules, findings }) {
    if (files.length === 0) return "check: no changed files to check.";

    const lines = [`check: ${count(files.length, "changed file")}`, ""];
    const unattributed = findings.filter((f) => !rules.some((rule) => rule.id === f.ruleId));
    const unreadable = new Set(unattributed.map((finding) => finding.file));
    let ran = 0;
    let skipped = 0;

    for (const rule of rules) {
        // A file nothing could be read from is not a file this rule looked at. Counting it
        // would hand the rule credit for a pass it never earned.
        const looked = files.filter(
            (file) => !unreadable.has(file) && (rule.appliesTo?.(file) ?? true),
        ).length;

        if (looked === 0) {
            skipped += 1;
            lines.push(`SKIP  ${rule.id}  ${rule.title} — no changed file it applies to`);
            continue;
        }

        ran += 1;
        const hits = findings.filter((finding) => finding.ruleId === rule.id);
        lines.push(
            `${hits.length === 0 ? "PASS" : "FAIL"}  ${rule.id}  ${count(looked, "file")}  ${rule.title}`,
        );
        lines.push(...hits.map(asLine));
    }

    for (const ruleId of new Set(unattributed.map((finding) => finding.ruleId))) {
        lines.push(`FAIL  ${ruleId}`);
        lines.push(...unattributed.filter((finding) => finding.ruleId === ruleId).map(asLine));
    }

    // Plain counts rather than a ratio: "1 of 0 rules fired" is what a ratio prints when the
    // only thing that fired was not a rule at all.
    const tally = [`${count(ran, "rule")} ran`];
    if (skipped > 0) tally.push(`${skipped} skipped`);
    tally.push(findings.length === 0 ? "nothing fired" : count(findings.length, "finding"));
    lines.push("", `${tally.join(", ")}.`);

    return lines.join("\n");
}

/** Non-zero on any finding, so a commit hook or a CI job can gate on the same call. */
export function exitCodeFor(findings) {
    return findings.length === 0 ? 0 : 1;
}

const asLine = (finding) => `        ${finding.file}:${finding.line}  ${finding.message}`;
const count = (n, noun) => `${n} ${noun}${n === 1 ? "" : "s"}`;
