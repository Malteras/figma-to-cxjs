import { readFile } from "node:fs/promises";
import path from "node:path";

/**
 * Matched over the whole source rather than line by line, because `=` is allowed to sit on a
 * different line from the attribute name and a per-line scan misses that. The attribute name
 * may itself contain dashes, so `aria-label-bind` splits into `aria-label` and `bind`.
 */
const SUFFIX_PROP = /([A-Za-z_$][\w$-]*)-(expr|bind|tpl)\s*=/g;

/** What to write instead, per suffix, naming the attribute that was actually written. */
const TYPED_FORM = {
    bind: (attr) => `Use a typed accessor chain: \`${attr}={$m.field}\`.`,
    tpl: (attr) => `Use the typed template helper: \`${attr}={tpl($m.a, $m.b, "{0} ({1})")}\`.`,
    expr: (attr) =>
        `Use the typed expression helper: \`${attr}={expr($m.active, (active) => …)}\` — or a helper like \`truthy()\` / \`equal()\` where one fits.`,
};

/**
 * CHECKLIST.md line 5 — the `-expr` / `-bind` / `-tpl` suffix props.
 *
 * This build is TS-first with no CxJS transform plugin, so `text-bind="$page.name"`
 * typechecks and then does nothing at runtime: it leaks to the DOM as a dead attribute and
 * the binding silently never happens.
 *
 * What the message points at matters as much as the catch, so it names the offending
 * attribute rather than a stock one — telling someone who wrote `aria-label-bind` to write
 * `text={…}` just moves the violation. The house form is a **typed accessor chain**, with
 * `tpl()` / `format()` for templating and `expr()` / `computable()` for the rest. The string
 * object form (`{{ bind: "…" }}`) does work without the plugin, but it is the escape hatch
 * for runtime-only vars like a `Repeater`'s `$index`, not the answer here: it gives up type
 * safety, IDE navigation and safe rename, which is what the project moved away from strings
 * to get.
 *
 * Deliberately a text scan for now, which means it also fires inside comments and string
 * literals — a known false positive, called out in CHECKLIST.md line 5 so a reader knows to
 * say so rather than mangle the code around it. Slice #3 of #75 moves this rule to eslint,
 * where it reads the syntax tree and that goes away. Nothing outside this file may know that
 * a scan is what runs today, which is why the rule reports which files it examined instead of
 * leaving the report to guess.
 */
export const noSuffixProps = {
    id: "checklist-5",
    title: "suffix props (-expr / -bind / -tpl) silently no-op in this build",
    fixtures: "suffix-props",

    appliesTo: (file) => file.endsWith(".tsx"),

    async run(files, { root }) {
        const findings = [];
        const examined = [];

        for (const file of files) {
            const source = await readFile(path.resolve(root, file), "utf8");
            examined.push(file);

            for (const match of source.matchAll(SUFFIX_PROP)) {
                const [, attribute, suffix] = match;

                findings.push({
                    ruleId: noSuffixProps.id,
                    file,
                    line: lineOf(source, match.index),
                    message: `\`${attribute}-${suffix}\` never runs in this build — it leaks to the DOM as a dead attribute. ${TYPED_FORM[suffix](attribute)}`,
                });
            }
        }

        return { findings, examined };
    },
};

/** 1-based line of a character offset, counting CRLF and LF alike. */
function lineOf(source, offset) {
    return source.slice(0, offset).split(/\r?\n/).length;
}
