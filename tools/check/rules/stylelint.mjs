import { readFileSync, statSync } from "node:fs";
import path from "node:path";

import stylelint from "stylelint";

/**
 * The checklist's SCSS rules, run through stylelint behind the checker seam.
 *
 * Mirrors `rules/eslint.mjs`: one stylelint pass per file, shared across however many
 * checker rules read it, cached by the file's mtime so a rewrite between two calls in the
 * same process is read again. Callers of `check()` see rule id, file, line, message —
 * nothing stylelint-shaped leaks out.
 *
 * Routing a stylelint message to its checklist rule goes by stylelint rule id
 * (`BY_STYLELINT_RULE`). Two stock rules both express checklist item 18, which bans
 * hardcoded px *and* hex — the checklist line is the unit here, not the stylelint rule.
 *
 * Comments never fire: stylelint reads the syntax tree (postcss-scss), where a
 * commented-out declaration is a comment node, not a declaration — the tree-level version
 * of the `sed 's://.*::'` the checklist's manual greps use.
 *
 * Files are linted one at a time via `code` rather than handed to stylelint as a `files`
 * glob: a Windows absolute path fed to the glob layer is misread as a pattern, and the
 * checker's callers are exactly the ones that hand over absolute Windows paths.
 */

/** stylelint rule id → checklist rule id. */
const BY_STYLELINT_RULE = {
    "color-no-hex": "checklist-18",
    "unit-disallowed-list": "checklist-18",
    "local/no-overprecise-rem": "checklist-19",
    "local/class-naming": "checklist-23",
    "local/no-duplicate-in-mod": "checklist-24",
};

/** Not a rule firing — the file could not be parsed, so nothing checked it. */
const SYNTAX = "CssSyntaxError";

/**
 * Lint results per absolute path, keyed with the file's mtime so a file rewritten between
 * two calls in the same process (an editor hook, a test) is read again, not served stale.
 */
const cache = new Map();

/**
 * Digests one stylelint result into what the rules need: findings routed to checklist
 * ids, and parse errors kept separate. stylelint reports a parse error as a warning whose
 * rule is `CssSyntaxError`, not as a separate channel the way eslint does.
 */
function digest(result) {
    const [fatal, warnings] = [
        result.warnings.filter((w) => w.rule === SYNTAX),
        result.warnings.filter((w) => w.rule !== SYNTAX),
    ];

    return {
        fatal: fatal.map((w) => ({ line: w.line ?? 1, message: w.text })),
        findings: warnings.flatMap((w) => {
            const checklistId = BY_STYLELINT_RULE[w.rule];
            if (!checklistId) return [];
            // stylelint suffixes every message with its own rule id in parentheses;
            // the checker prints checklist ids, so the suffix is noise.
            const suffix = ` (${w.rule})`;
            const message = w.text.endsWith(suffix)
                ? w.text.slice(0, -suffix.length)
                : w.text;
            return [
                {
                    checklistId,
                    line: w.line,
                    message,
                    // stylelint's own warning severity is the checker's warning tier:
                    // advice, exit code untouched. Anything else stays a failure.
                    ...(w.severity === "warning" ? { severity: "warning" } : {}),
                },
            ];
        }),
    };
}

/** Lints whatever in `files` is not already cached, then returns every file's entry. */
async function analyze(files, root) {
    const keyed = files.map((file) => {
        const absolute = path.resolve(root, file);
        return { file, absolute, mtime: statSync(absolute).mtimeMs };
    });

    for (const { absolute, mtime } of keyed) {
        if (cache.get(absolute)?.mtime === mtime) continue;

        const { results } = await stylelint.lint({
            code: readFileSync(absolute, "utf8"),
            codeFilename: absolute,
            cwd: root,
        });
        cache.set(absolute, { mtime, entry: digest(results[0]) });
    }

    return keyed.map(({ file, absolute }) => ({ file, entry: cache.get(absolute)?.entry }));
}

/** One checker rule per checklist item, over `.scss` files. */
function checklistRule({ n, title, fixtures }) {
    const id = `checklist-${n}`;

    // A parse error is one event per file, but every rule here sees the same entry. The
    // FIRST rule reports it — decided from the registry alone, deterministically, on
    // every run, for the same reason as in `rules/eslint.mjs`.
    const claimsFatalsFor = () => stylelintRules[0]?.id === id;

    return {
        id,
        title,
        fixtures,
        ext: "scss",
        appliesTo: (file) => file.endsWith(".scss"),

        async run(files, { root }) {
            const findings = [];
            const examined = [];

            for (const { file, entry } of await analyze(files, root)) {
                if (!entry) continue;
                examined.push(file);

                if (entry.fatal.length > 0 && claimsFatalsFor()) {
                    findings.push(
                        ...entry.fatal.map((m) => ({
                            ruleId: "check-stylelint-parse",
                            file,
                            line: m.line,
                            message: `stylelint could not parse this file — no SCSS rule checked it. ${m.message}`,
                        })),
                    );
                }

                findings.push(
                    ...entry.findings
                        .filter((finding) => finding.checklistId === id)
                        .map((finding) => ({
                            ruleId: id,
                            file,
                            line: finding.line,
                            message: finding.message,
                            ...(finding.severity ? { severity: finding.severity } : {}),
                        })),
                );
            }

            return { findings, examined };
        },
    };
}

/** Every SCSS rule, in checklist order. */
export const stylelintRules = [
    checklistRule({
        n: 18,
        title: "hardcoded px or hex colour — use a design token",
        fixtures: "scss-hardcoded-values",
    }),
    checklistRule({
        n: 19,
        title: "a rem value with three or more decimals — round to at most two",
        fixtures: "scss-rem-precision",
    }),
    checklistRule({
        n: 23,
        title: "class name outside the naming rules (dash, prefix, double underscore)",
        fixtures: "scss-class-naming",
    }),
    checklistRule({
        n: 24,
        title: "a declaration in a mod that repeats its base — candidate, a repeat can be deliberate",
        fixtures: "mod-repeats-base",
    }),
];
