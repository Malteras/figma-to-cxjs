import stylelint from "stylelint";

/**
 * Checklist item 19: a rem value with three or more decimals.
 *
 * A number like `18.6875rem` did not come from a person — it is a pixel measurement
 * divided by 16 and pasted. The convention allows a rem with at most two decimals (a
 * number someone would actually choose); anything more precise is off-grid and must be
 * rounded, with the difference reported to the designer.
 *
 * No stock stylelint rule reads the *precision* of a number, so this is the one custom
 * plugin in the SCSS layer. It walks declarations only — a commented-out value is a
 * comment node and never reaches it.
 */

const ruleName = "local/no-overprecise-rem";

const messages = stylelint.utils.ruleMessages(ruleName, {
    rejected: (value) =>
        `"${value}" has three or more decimals — round to at most two and report the difference to the designer`,
});

// Case-insensitive: CSS unit names are — `0.4375REM` is the same unit as `0.4375rem`.
const OVERPRECISE = /\d*\.\d{3,}rem\b/gi;

const ruleFunction = (primary) => (root, result) => {
    const valid = stylelint.utils.validateOptions(result, ruleName, {
        actual: primary,
        possible: [true],
    });
    if (!valid) return;

    root.walkDecls((decl) => {
        for (const match of decl.value.matchAll(OVERPRECISE)) {
            stylelint.utils.report({
                message: messages.rejected(match[0]),
                node: decl,
                result,
                ruleName,
                word: match[0],
            });
        }
    });
};

ruleFunction.ruleName = ruleName;
ruleFunction.messages = messages;

export default stylelint.createPlugin(ruleName, ruleFunction);
