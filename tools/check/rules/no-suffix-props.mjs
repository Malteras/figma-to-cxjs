import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * CHECKLIST.md line 5 — the `-expr` / `-bind` / `-tpl` suffix props.
 *
 * This build is TS-first with no CxJS transform plugin, so `text-bind="$page.name"`
 * typechecks and then does nothing at runtime: it leaks to the DOM as a dead attribute
 * and the binding silently never happens.
 *
 * What the message points at matters as much as the catch. The house form is a **typed
 * accessor chain** — `text={$m.name}` — with `tpl()` / `format()` for templating and
 * `expr()` / `computable()` for the rest. The string object form (`{{ bind: "…" }}`) does
 * work without the plugin, but it is the escape hatch for runtime-only vars like a
 * `Repeater`'s `$index`, not the answer here: it gives up type safety, IDE navigation and
 * safe rename, which is what the project moved away from strings to get. A rule that fires
 * correctly and then recommends the wrong replacement just moves the violation.
 *
 * Deliberately a text scan for now. Slice #3 of #75 moves this rule to eslint, where it
 * reads the syntax tree and stops matching inside comments and strings — the known false
 * positive here. Nothing outside this file may know that a scan is what runs today.
 *
 * Matched over the whole source rather than line by line, because `=` is allowed to sit on
 * a different line from the attribute name and a per-line scan misses that. The attribute
 * name may itself contain dashes (`aria-label-bind`), and the finding names the whole
 * attribute so a reader can search for it.
 */
const SUFFIX_PROP = /([A-Za-z_$][\w$-]*-(?:expr|bind|tpl))\s*=/g;

/** What to write instead, per suffix — the typed form first, every time. */
const TYPED_FORM = {
    bind: "Use a typed accessor chain: `text={$m.field}`.",
    tpl: 'Use the typed template helper: `text={tpl($m.a, $m.b, "{0} ({1})")}`.',
    expr: "Use the typed expression helper: `class={expr($m.active, (active) => …)}` — or a helper like `truthy()` / `equal()` where one fits.",
};

export const noSuffixProps = {
    id: "checklist-5",
    title: "suffix props (-expr / -bind / -tpl) silently no-op in this build",
    fixtures: "suffix-props",

    appliesTo: (file) => file.endsWith(".tsx"),

    async run(files, { root }) {
        const findings = [];

        for (const file of files) {
            const source = await readFile(path.resolve(root, file), "utf8");

            for (const match of source.matchAll(SUFFIX_PROP)) {
                const prop = match[1];

                findings.push({
                    ruleId: noSuffixProps.id,
                    file,
                    line: lineOf(source, match.index),
                    message: `\`${prop}\` never runs in this build — it leaks to the DOM as a dead attribute. ${TYPED_FORM[prop.slice(prop.lastIndexOf("-") + 1)]}`,
                });
            }
        }

        return findings;
    },
};

/** 1-based line of a character offset, counting CRLF and LF alike. */
function lineOf(source, offset) {
    return source.slice(0, offset).split(/\r?\n/).length;
}
