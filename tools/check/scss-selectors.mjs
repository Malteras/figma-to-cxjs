import scss from "postcss-scss";

/**
 * Resolving SCSS selectors the way Sass will — the one implementation, shared by the
 * `local/class-naming` stylelint plugin and the cross-file "is this selector referenced"
 * scan.
 *
 * `&` concatenation (`.navbar { &_item {} }` → `.navbar_item`) is how nearly all of this
 * repo's SCSS is written, so anything that reads flat selector text sees names that do not
 * exist and misses the ones that do.
 */

/** The closest ancestor that is itself a rule, seen through any at-rule in between. */
function nearestRule(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type === "rule") return parent;
    }
    return null;
}

/**
 * The selectors a rule will compile to. Only `&` needs the parent substituted in — a
 * nested selector without `&` keeps its own class names, which is all a name check reads.
 */
export function resolvedSelectors(rule) {
    const parent = nearestRule(rule);
    if (!parent) return rule.selectors;

    const bases = resolvedSelectors(parent);
    return rule.selectors.flatMap((selector) =>
        selector.includes("&") ? bases.map((base) => selector.replaceAll("&", base)) : [selector],
    );
}

/** Every class name in a selector — deliberately wide, so an odd name is seen, not skipped. */
const CLASS = /\.([A-Za-z0-9_-]+)/g;

/**
 * Every class name a stylesheet declares, with the line it is written on.
 *
 * Selectors holding interpolation (`#{...}`) are skipped: what they compile to is not
 * knowable statically, and guessing produces a name that exists nowhere.
 *
 * @param {string} text The stylesheet's source.
 * @returns {{name: string, line: number}[]} In source order, one entry per occurrence.
 */
export function declaredClassNames(text) {
    const names = [];

    scss.parse(text).walkRules((rule) => {
        for (const selector of resolvedSelectors(rule)) {
            if (selector.includes("#{")) continue;

            for (const match of selector.matchAll(CLASS)) {
                names.push({ name: match[1], line: rule.source?.start?.line ?? 1 });
            }
        }
    });

    return names;
}
