import { statSync } from "node:fs";
import path from "node:path";

import { ESLint } from "eslint";

/**
 * The checklist's code-shape rules, run through eslint behind the checker seam.
 *
 * One eslint pass per file, however many checklist rules read it: every checker rule below
 * shares a per-file cache of lint results, so the first rule to ask about a file lints it
 * and the other twelve filter the same messages. Callers of `check()` see none of this —
 * findings come back as rule id, file, line, message, exactly as before the migration.
 *
 * Routing an eslint message to its checklist rule:
 * - `no-restricted-syntax` hits carry a `[checklist-N]` tag in the message (the contract
 *   with `eslint.config.mjs`); the tag picks the rule and is stripped before printing.
 * - The stock rules and the local plugin rule are mapped by their eslint rule id.
 *
 * Coverage is what eslint actually read. A file eslint's own ignore config drops comes back
 * with an "ignored" warning and no findings — counting it as examined would print a pass
 * for a file nothing ever read, so it is left out of `examined` and the report shows the
 * smaller number.
 */

/** eslint rule id → checklist rule id, for everything that is not a tagged selector. */
const BY_ESLINT_RULE = {
    "local/no-single-child-wrapper": "checklist-2",
    "local/no-stranded-flex-child": "checklist-4",
    "local/require-jsdoc-on-exports": "checklist-13",
    "local/no-repeated-class-strings": "checklist-3",
    "local/no-duplicate-put-into": "checklist-29",
    "local/no-suffix-props": "checklist-5",
    "@typescript-eslint/consistent-type-imports": "checklist-14",
    "prefer-const": "checklist-17",
};

const TAG = /^\[(checklist-\d+)\]\s*/;

/** One engine per root; roots differ only in tests that drive a throwaway tree. */
const engines = new Map();

/**
 * Lint results per absolute path, keyed with the file's mtime so a file rewritten between
 * two calls in the same process (an editor hook, a test) is read again, not served stale.
 */
const cache = new Map();

function engineFor(root) {
    if (!engines.has(root)) {
        engines.set(root, new ESLint({ cwd: root }));
    }
    return engines.get(root);
}

/**
 * Digests one eslint result into what the rules need: findings routed to checklist ids,
 * fatal (parse) errors kept separate, and whether eslint refused the file as ignored.
 */
function digest(result) {
    return {
        ignored: result.messages.some(
            (m) => m.ruleId === null && !m.fatal && /ignored/i.test(m.message),
        ),
        fatal: result.messages
            .filter((m) => m.fatal)
            .map((m) => ({ line: m.line ?? 1, message: m.message })),
        findings: result.messages.flatMap((m) => {
            const tagged = m.message.match(TAG);
            const checklistId = tagged ? tagged[1] : BY_ESLINT_RULE[m.ruleId];
            if (!checklistId) return [];
            return [
                {
                    checklistId,
                    line: m.line,
                    message: m.message.replace(TAG, ""),
                    // eslint's "warn" is the checker's warning tier: advice, exit code
                    // untouched. Anything else stays a failure by omission.
                    ...(m.severity === 1 ? { severity: "warning" } : {}),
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

    const pending = keyed.filter(({ absolute, mtime }) => cache.get(absolute)?.mtime !== mtime);
    if (pending.length > 0) {
        const results = await engineFor(root).lintFiles(pending.map((p) => p.absolute));
        for (const result of results) {
            const mtime = pending.find((p) => p.absolute === result.filePath)?.mtime;
            cache.set(result.filePath, { mtime, entry: digest(result) });
        }

        // A path eslint's DEFAULT ignores drop (node_modules, a dotfolder) returns no
        // result object at all, unlike an explicit ignore which returns an "ignored"
        // warning. Cache it as ignored so it behaves like one — left out of `examined`,
        // never a dangling undefined.
        for (const { absolute, mtime } of pending) {
            if (cache.get(absolute)?.mtime !== mtime) {
                cache.set(absolute, {
                    mtime,
                    entry: { ignored: true, fatal: [], findings: [] },
                });
            }
        }
    }

    return keyed.map(({ file, absolute }) => ({ file, entry: cache.get(absolute)?.entry }));
}

/**
 * One checker rule per checklist item. `ts: true` widens the rule from `.tsx` to `.ts` as
 * well — the split the checklist itself makes between its two sections.
 */
function checklistRule({ n, title, fixtures, ts = false }) {
    const id = `checklist-${n}`;

    // A parse error is one event per file, but thirteen rules each see the same entry. The
    // FIRST rule that applies to the file reports it — a decision each rule can make from
    // the registry alone, deterministically, on every run. (Claiming it via a flag on the
    // cached entry instead would report it only on the first `check()` call in a process:
    // every later call would show the still-broken file as passing.)
    const claimsFatalsFor = (file) => eslintRules.find((rule) => rule.appliesTo(file))?.id === id;

    return {
        id,
        title,
        fixtures,
        appliesTo: (file) => file.endsWith(".tsx") || (ts && file.endsWith(".ts")),

        async run(files, { root }) {
            const findings = [];
            const examined = [];

            for (const { file, entry } of await analyze(files, root)) {
                if (!entry || entry.ignored) continue;
                examined.push(file);

                if (entry.fatal.length > 0 && claimsFatalsFor(file)) {
                    findings.push(
                        ...entry.fatal.map((m) => ({
                            ruleId: "check-eslint-parse",
                            file,
                            line: m.line,
                            message: `eslint could not parse this file — no code-shape rule checked it. ${m.message}`,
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

/** Every code-shape rule, in checklist order. Item 13 (JSDoc) is judgement, not shape. */
export const eslintRules = [
    checklistRule({
        n: 2,
        title: "a container holding exactly one child — candidate, the child's type decides",
        fixtures: "single-child-wrapper",
    }),
    checklistRule({
        n: 3,
        title: "the same class string written 3+ times in one file",
        fixtures: "repeated-class-strings",
    }),
    checklistRule({
        n: 4,
        title: "a flex-child utility whose parent is not a flex container — candidate",
        fixtures: "stranded-flex-child",
    }),
    checklistRule({
        n: 5,
        title: "suffix props (-expr / -bind / -tpl) silently no-op in this build",
        fixtures: "suffix-props",
    }),
    checklistRule({ n: 6, title: "raw <button> element", fixtures: "raw-button" }),
    checklistRule({
        n: 7,
        title: "{cond && <JSX/>} in markup is non-reactive",
        fixtures: "jsx-and",
    }),
    checklistRule({ n: 8, title: "the legacy <cx> wrapper", fixtures: "cx-wrapper" }),
    checklistRule({ n: 9, title: "inline style= / styles=", fixtures: "inline-style" }),
    checklistRule({
        n: 10,
        title: 'window.store and raw string bind("…")',
        fixtures: "string-bindings",
    }),
    checklistRule({
        n: 11,
        title: "!! applied to an accessor chain",
        fixtures: "double-bang",
    }),
    checklistRule({
        n: 12,
        title: "expr() or an accessor chain hoisted into a variable",
        fixtures: "hoisted-expr",
    }),
    checklistRule({
        n: 13,
        title: "an exported symbol with no JSDoc — candidate, the diff decides",
        fixtures: "missing-jsdoc",
        ts: true,
    }),
    checklistRule({ n: 14, title: "import type", fixtures: "import-type", ts: true }),
    checklistRule({
        n: 15,
        title: "private on a Controller method",
        fixtures: "private-controller-method",
        ts: true,
    }),
    checklistRule({
        n: 16,
        title: ".then() inside onInit",
        fixtures: "then-in-oninit",
        ts: true,
    }),
    checklistRule({
        n: 17,
        title: "a let that is never reassigned",
        fixtures: "let-never-reassigned",
        ts: true,
    }),
    checklistRule({
        n: 29,
        title: "two pieces tagged into the same named hole — candidate, exclusive branches are legitimate",
        fixtures: "duplicate-put-into",
    }),
];
