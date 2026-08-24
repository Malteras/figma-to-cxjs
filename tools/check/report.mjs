/**
 * Turning findings into something a person reads, and into an exit code.
 *
 * Kept apart from the checker itself so both are testable without spawning a process: the
 * checker answers "what is wrong", this answers "how it is said" and "does the run fail".
 * `cli.mjs` is the only place the two are wired together.
 */

/** Deliberately-broken sample files live here; they exist to be caught by a test. */
const FIXTURES = "tools/check/fixtures/";

/**
 * Where a rule's fixture pair lives. One place spells this out, so the list of paths the
 * checker refuses to fail on and the list a test drives are the same list.
 */
export function fixturePathsFor(rule) {
    const ext = rule.ext ?? "tsx";
    return {
        bad: `${FIXTURES}${rule.fixtures}/bad.${ext}`,
        good: `${FIXTURES}${rule.fixtures}/good.${ext}`,
    };
}

/**
 * Tidies a list of paths: drops blank entries and dedupes a file that is both staged and
 * edited again, then sorts so the output is stable.
 *
 * Used directly for paths a caller named explicitly — if someone asks about a specific file,
 * that file gets checked, whatever it is. Paths are never trimmed: a leading or trailing
 * space is a legal part of a filename, and silently rewriting a path is how a file stops
 * being checked without anyone noticing.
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
 * One line per rule, and the line says **how many files that rule actually examined** — a
 * number the rule reported, never one inferred here from which files ought to apply.
 *
 * A rule that quietly matches nothing is the failure mode this whole exercise exists to
 * prevent, and a bare `PASS` cannot tell "read forty files and found nothing" apart from
 * "read none". So a rule that examined nothing reports `SKIP` and says why, never `PASS`.
 * Each finding then gets its own `file:line` line, because a count is not something a person
 * can act on.
 *
 * Findings whose rule id is not in `rules` are printed too, under their own heading. The
 * checker reports a path it could not read that way, and a finding no heading claimed would
 * otherwise vanish from the output while still failing the run — the most confusing outcome
 * available.
 *
 * @param {{files: string[], rules: {id: string, title: string}[], findings: {ruleId: string, file: string, line: number, message: string}[], coverage: Record<string, number>}} run
 */
export function formatReport({ files, rules, findings, coverage = {} }) {
    if (files.length === 0) return "check: no changed files to check.";

    const lines = [`check: ${count(files.length, "changed file")}`, ""];
    let ran = 0;
    let skipped = 0;

    for (const rule of rules) {
        const examined = coverage[rule.id] ?? 0;

        if (examined === 0) {
            skipped += 1;
            lines.push(`SKIP  ${rule.id}  ${rule.title} — examined no file`);
            continue;
        }

        ran += 1;
        const hits = findings.filter((finding) => finding.ruleId === rule.id);
        lines.push(
            `${hits.length === 0 ? "PASS" : "FAIL"}  ${rule.id}  ${count(examined, "file")}  ${rule.title}`,
        );
        lines.push(...hits.map(asLine));
    }

    const unattributed = findings.filter((f) => !rules.some((rule) => rule.id === f.ruleId));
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
