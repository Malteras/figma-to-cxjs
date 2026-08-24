import stylelint from "stylelint";

/**
 * Checklist item 24: a declaration inside a mod or state rule that repeats its base.
 *
 * A mod holds only what differs. `&:hover { display: block }` under a base that already
 * says `display: block` adds nothing, and every such line is one more place to forget when
 * the base changes.
 *
 * **Only same-element nesting counts.** `&:hover`, `&.primary`, `&[disabled]` style the
 * very element the base styles, so a repeat there is dead weight. A nested rule for a
 * DIFFERENT element inherits nothing automatically, so the same declaration written there
 * is doing real work and must never be reported. That includes the shape this repo writes
 * most: `&_backcard` is Sass string concatenation, compiling to `.breadcrumbs_backcard` —
 * a new class on a different element, not a mod of the base.
 *
 * A **warning**, never a failure: a repeat can be deliberate — restating a value to guard
 * against a base that is about to change, or to override a cx default that lands between
 * the two rules — and only a person reading the component can tell.
 */

const ruleName = "local/no-duplicate-in-mod";

const messages = stylelint.utils.ruleMessages(ruleName, {
    repeated: (prop, value, base) =>
        `"${prop}: ${value}" repeats what "${base}" already sets — a mod holds only what differs from its base`,
});

/**
 * A nested selector styling the SAME element: `&` followed by a class, a pseudo, an
 * attribute — or nothing. `&_name` / `&-name` / `&name` are concatenation: they build a
 * different class name, so they are a different element.
 */
const SAME_ELEMENT = /^&(?:[.:[][^\s]*)?$/;

/** The nearest ancestor rule, seen through any at-rule in between. */
function parentRule(node) {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type === "rule") return parent;
    }
    return null;
}

const ruleFunction = (primary) => (root, result) => {
    const valid = stylelint.utils.validateOptions(result, ruleName, {
        actual: primary,
        possible: [true],
    });
    if (!valid) return;

    root.walkRules((rule) => {
        const base = parentRule(rule);
        if (!base) return;
        if (!rule.selectors.every((selector) => SAME_ELEMENT.test(selector.trim()))) return;

        rule.each((node) => {
            if (node.type !== "decl") return;

            const repeats = base.some(
                (sibling) =>
                    sibling.type === "decl" &&
                    sibling.prop === node.prop &&
                    sibling.value === node.value,
            );
            if (!repeats) return;

            stylelint.utils.report({
                message: messages.repeated(node.prop, node.value, base.selector),
                node,
                result,
                ruleName,
            });
        });
    });
};

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;

export default stylelint.createPlugin(ruleName, ruleFunction);
