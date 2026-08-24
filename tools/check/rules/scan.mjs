import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";

import { declaredClassNames } from "../scss-selectors.mjs";

/**
 * The checklist rules that fit neither linter — plain text scans behind the same checker
 * seam as `rules/eslint.mjs` and `rules/stylelint.mjs`. Callers of `check()` see rule id,
 * file, line, message, exactly as for every other rule; that a rule is a scan rather than
 * a lint pass is an implementation detail that must never leak out.
 *
 * These scans read lines with comments stripped first — the checklist's manual greps do
 * the same with `sed 's://.*::'` — so a comment that merely mentions a forbidden pattern
 * never fires.
 */

/** A path as git prints it — forward slashes — whatever a Windows caller handed over. */
const normalize = (file) => file.replaceAll("\\", "/");

/**
 * The file's lines with `//` and `/* … *\/` comments blanked out, line count preserved so
 * a finding's line number still points at the real file.
 */
function codeLines(text) {
    const lines = [];
    let inBlock = false;

    for (const raw of text.split(/\r?\n/)) {
        let line = "";

        for (let i = 0; i < raw.length; i += 1) {
            if (inBlock) {
                if (raw[i] === "*" && raw[i + 1] === "/") {
                    inBlock = false;
                    i += 1;
                }
                continue;
            }
            if (raw[i] === "/" && raw[i + 1] === "*") {
                inBlock = true;
                i += 1;
                continue;
            }
            if (raw[i] === "/" && raw[i + 1] === "/") break;
            line += raw[i];
        }

        lines.push(line);
    }

    return lines;
}

/** A `.cxb-*` or `.cxe-*` class selector, as written in a stylesheet. */
const WIDGET_CLASS = /\.cx[be]-[\w-]+/;

/**
 * CHECKLIST.md item 21 — a widget-class selector inside `src/theme/maps/`.
 *
 * The theming ladder puts map merges in `maps/` and raw widget CSS in `overrides/`; a
 * `.cxb-*` / `.cxe-*` selector in a maps file is CSS smuggled into the wrong rung. The
 * rule is path-scoped: an overrides file, or any component stylesheet, writes those
 * selectors legitimately.
 */
const cxSelectorInMaps = {
    id: "checklist-21",
    title: "a .cxb-/.cxe- selector inside theme/maps/ — maps files hold only map merges",
    fixtures: "maps-widget-selector",
    ext: "scss",

    appliesTo: (file) => {
        const at = normalize(file);
        return (
            at.endsWith(".scss") &&
            (at.startsWith("src/theme/maps/") ||
                at.includes("fixtures/maps-widget-selector/"))
        );
    },

    async run(files, { root }) {
        const findings = [];
        const examined = [];

        for (const file of files) {
            const text = readFileSync(path.resolve(root, file), "utf8");
            examined.push(file);

            codeLines(text).forEach((line, index) => {
                const match = line.match(WIDGET_CLASS);
                if (!match) return;

                findings.push({
                    ruleId: cxSelectorInMaps.id,
                    file,
                    line: index + 1,
                    message: `\`${match[0]}\` — a maps/ file holds only map merges; a widget-class selector belongs in src/theme/overrides/.`,
                });
            });
        }

        return { findings, examined };
    },
};



/** cx renders these itself — our markup never writes one, so absence proves nothing. */
const CX_OWNED = /^cx[a-z]?-/;

/** Directories a reference could never live in. */
const UNSEARCHED = new Set(["node_modules", ".git", "dist", "build"]);

/** Every `.tsx` in the tree, read once per run — the haystack a class name is looked for in. */
function markupSources(root) {
    const texts = [];
    const walk = (dir) => {
        for (const entry of readdirSync(dir, { withFileTypes: true })) {
            if (entry.isDirectory()) {
                if (!UNSEARCHED.has(entry.name)) walk(path.join(dir, entry.name));
                continue;
            }
            if (entry.name.endsWith(".tsx")) {
                texts.push(readFileSync(path.join(dir, entry.name), "utf8"));
            }
        }
    };
    walk(root);
    return texts;
}

/**
 * CHECKLIST.md item 20 — a selector with no apparent reference in any `.tsx`.
 *
 * **Cross-file**, so it runs in whole-diff mode only: the reference to a class lives in
 * markup that is very often not itself in the diff, and a per-file run would report every
 * live class as dead.
 *
 * A warning, never a failure, because the lookup is fuzzy by nature. A class assembled at
 * runtime, named in a string this scan reads as prose, or written in a file kind it does
 * not search, is alive and still looks unreferenced from here. cx's own classes are exempt
 * outright — cx renders those, our markup never writes them.
 */
const unreferencedSelector = {
    id: "checklist-20",
    title: "a selector with no apparent reference in any .tsx — candidate, the lookup is fuzzy",
    fixtures: "unreferenced-selector",
    ext: "scss",
    crossFile: true,

    // Scoped to the app's own stylesheets: a stylesheet outside `src/` is not markup's to
    // reference, and reporting one as dead is noise. (The fixture pair is in scope so the
    // rule can be shown firing and staying quiet.)
    appliesTo: (file) => {
        const at = normalize(file);
        return (
            at.endsWith(".scss") &&
            (at.startsWith("src/") || at.includes("fixtures/unreferenced-selector/"))
        );
    },

    async run(files, { root }) {
        const findings = [];
        const examined = [];
        const markup = markupSources(root);
        const referenced = (name) => {
            // Whole-word, so a stray `card_title` never counts `.card` as alive.
            const word = new RegExp(String.raw`\b` + name.replaceAll("-", "\-") + String.raw`\b`);
            return markup.some((text) => word.test(text));
        };

        for (const file of files) {
            const text = readFileSync(path.resolve(root, file), "utf8");
            examined.push(file);

            const reported = new Set();
            for (const { name, line } of declaredClassNames(text)) {
                if (CX_OWNED.test(name) || reported.has(name) || referenced(name)) continue;
                reported.add(name);

                findings.push({
                    ruleId: unreferencedSelector.id,
                    file,
                    line,
                    severity: "warning",
                    message: `\`.${name}\` is referenced from no .tsx in the tree — delete the rule, or confirm the class is applied somewhere this scan cannot see.`,
                });
            }
        }

        return { findings, examined };
    },
};

/** Every scan rule, in checklist order. */
export const scanRules = [cxSelectorInMaps, unreferencedSelector];
