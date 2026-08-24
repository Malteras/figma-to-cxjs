import stylelint from "stylelint";

/**
 * Checklist item 23: the shape half of the class naming rules.
 *
 * A block is lowercase with no dashes (`.navbar`), an element is `block_element` with ONE
 * underscore (`.navbar_menuitem`), and a mod/state is its own dash-less class combined
 * with the block (`.primary.navbar`, `.navbar.selected`). cx's own classes (`.cxb-*`,
 * `.cxe-*`, `.cxm-*`, `.cxs-*`, `.cx-*`) are exempt — we do not name those, cx does.
 *
 * The stock `selector-class-pattern` cannot do this job here: it never resolves Sass's
 * string-concatenation nesting (`.navbar { &_menuitem {} }` → `.navbar_menuitem`), which
 * is how this codebase writes nearly all of its SCSS — so it reports the dominant shape
 * as clean without ever checking it. This rule resolves `&` the way Sass will, then holds
 * every class name in the resolved selector to the pattern.
 *
 * What a pattern cannot see: which class is the block. So "an element carries its block's
 * name", "mod before / state after the block" and "mod combined with its block" stay on
 * the human checklist line.
 */

const ruleName = "local/class-naming";

const messages = stylelint.utils.ruleMessages(ruleName, {
    rejected: (name) =>
        `".${name}" is outside the naming rules — a block is lowercase with no dashes (.navbar), an element is block_element with one underscore (.navbar_menuitem), a mod/state is its own class combined with the block (.primary.navbar, .navbar.selected)`,
});

/** Our names, or a cx-owned class we must leave alone. */
const ALLOWED = /^(?:cx[a-z]?-[a-z0-9-]+|[a-z][a-z0-9]*(?:_[a-z0-9]+)?)$/;

/** Every class name in a resolved selector — deliberately wider than ALLOWED, so a wrong name is extracted and then rejected rather than skipped. */
const CLASS = /\.([A-Za-z0-9_-]+)/g;

/** The closest ancestor that is itself a rule, seen through any at-rule in between. */
function nearestRule(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type === "rule") return parent;
    }
    return null;
}

/**
 * The selectors this rule will compile to. Only `&` needs the parent substituted in —
 * a nested selector without `&` keeps its class names intact, which is all the pattern
 * check reads.
 */
function resolvedSelectors(rule) {
    const parent = nearestRule(rule);
    if (!parent) return rule.selectors;

    const bases = resolvedSelectors(parent);
    return rule.selectors.flatMap((selector) =>
        selector.includes("&") ? bases.map((base) => selector.replaceAll("&", base)) : [selector],
    );
}

const ruleFunction = (primary) => (root, result) => {
    const valid = stylelint.utils.validateOptions(result, ruleName, {
        actual: primary,
        possible: [true],
    });
    if (!valid) return;

    root.walkRules((rule) => {
        for (const selector of resolvedSelectors(rule)) {
            // A selector holding interpolation cannot be judged statically.
            if (selector.includes("#{")) continue;

            for (const match of selector.matchAll(CLASS)) {
                if (ALLOWED.test(match[1])) continue;

                stylelint.utils.report({
                    message: messages.rejected(match[1]),
                    node: rule,
                    result,
                    ruleName,
                });
            }
        }
    });
};

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;

export default stylelint.createPlugin(ruleName, ruleFunction);
