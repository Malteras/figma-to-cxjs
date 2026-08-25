import tseslint from "typescript-eslint";

import { noSuffixProps } from "./tools/check/eslint/no-suffix-props.mjs";
import { noRepeatedClassStrings } from "./tools/check/eslint/no-repeated-class-strings.mjs";
import { noSingleChildWrapper } from "./tools/check/eslint/no-single-child-wrapper.mjs";
import { noStrandedFlexChild } from "./tools/check/eslint/no-stranded-flex-child.mjs";
import { noDuplicatePutInto } from "./tools/check/eslint/no-duplicate-put-into.mjs";
import { requireJsdocOnExports } from "./tools/check/eslint/require-jsdoc-on-exports.mjs";

/**
 * The code-shape rules from `.claude/cxjs/CHECKLIST.md`, expressed on the syntax tree.
 *
 * `npm run check` (tools/check) is the caller: it lints changed files through this config
 * and reports each hit under its checklist id. Every `no-restricted-syntax` message is
 * therefore tagged `[checklist-N]` — that tag is the contract with
 * `tools/check/rules/eslint.mjs`, which routes the message to the right checklist rule and
 * strips the tag before printing.
 *
 * Two rules are stock, configured rather than reimplemented: item 17 (a `let` never
 * reassigned) is `prefer-const`, and item 14 (`import type`) is
 * `@typescript-eslint/consistent-type-imports` with `prefer: "no-type-imports"`.
 *
 * Deliberately absent: any rule about importing a shared name from `cx/ui` versus
 * `cx/widgets`. 18 names are exported by both, both spellings are correct, and a rule
 * "fixing" that would churn dozens of files for nothing.
 */
export default [
    {
        files: ["**/*.{ts,tsx}"],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: { ecmaFeatures: { jsx: true } },
        },
        plugins: {
            "@typescript-eslint": tseslint.plugin,
            local: {
                rules: {
                    "no-suffix-props": noSuffixProps,
                    "no-repeated-class-strings": noRepeatedClassStrings,
                    "no-single-child-wrapper": noSingleChildWrapper,
                    "no-stranded-flex-child": noStrandedFlexChild,
                    "no-duplicate-put-into": noDuplicatePutInto,
                    "require-jsdoc-on-exports": requireJsdocOnExports,
                },
            },
        },
        rules: {
            // Item 5 — needs a rule, not a selector: the message names the actual attribute.
            "local/no-suffix-props": "error",

            // Item 3 — needs a rule, not a selector: the verdict is a count across the file.
            "local/no-repeated-class-strings": "error",

            // Item 2 — a WARNING, deliberately: the rule lists candidates, and the verdict
            // on a wrapper depends on its child's type, which only a person can judge.
            // "warn" is what keeps the finding out of the exit code.
            "local/no-single-child-wrapper": "warn",

            // Item 4 — a WARNING for the same reason: the parent's layout may come from a
            // class this file cannot see, so the rule lists candidates only.
            "local/no-stranded-flex-child": "warn",

            // Item 29 — a WARNING: three claims on one name in three mutually exclusive
            // branches are correct (`components/section` does exactly that), and only a
            // person can tell that apart from the R5 bug where they were siblings.
            "local/no-duplicate-put-into": "warn",

            // Item 13 — a WARNING: the rule sees a file, not the diff. Whether an
            // undocumented export was created here or merely brushed past, only the
            // person holding the diff knows.
            "local/require-jsdoc-on-exports": "warn",

            // Item 17 — stock rule.
            "prefer-const": "error",

            // Item 14 — stock rule.
            "@typescript-eslint/consistent-type-imports": [
                "error",
                { prefer: "no-type-imports" },
            ],

            "no-restricted-syntax": [
                "error",
                {
                    selector: "JSXOpeningElement[name.name='button']",
                    message:
                        "[checklist-6] Raw `<button>` — use the `Button` widget, or a `<div onClick>` where a widget does not fit.",
                },
                {
                    selector:
                        "JSXExpressionContainer > LogicalExpression[operator='&&'][right.type=/^JSX/]",
                    message:
                        "[checklist-7] `{cond && <JSX/>}` is non-reactive — accessor chains are proxy objects and always truthy. Use the `visible` prop.",
                },
                {
                    selector: "JSXOpeningElement[name.name='cx']",
                    message:
                        "[checklist-8] The `<cx>` wrapper is legacy — this TS-first build has no transform plugin and does not need it. Write the JSX directly.",
                },
                {
                    selector: "JSXAttribute[name.name=/^styles?$/]",
                    message:
                        "[checklist-9] Inline `style`/`styles` — move it to the component's SCSS. Only exception: a runtime-resolved `backgroundImage`.",
                },
                {
                    // Both spellings: `window.store` and `window["store"]`.
                    selector:
                        ":matches(MemberExpression[object.name='window'][property.name='store'], MemberExpression[object.name='window'][computed=true][property.value='store'])",
                    message:
                        "[checklist-10] `window.store` — use a typed `$m` accessor chain instead of reaching for the store globally.",
                },
                {
                    // /Literal$/ covers a plain string and a template literal alike.
                    selector: "CallExpression[callee.name='bind'][arguments.0.type=/Literal$/]",
                    message:
                        "[checklist-10] Raw string binding `bind(\"…\")` — use a typed `$m` accessor chain.",
                },
                {
                    selector:
                        "UnaryExpression[operator='!'] > UnaryExpression[operator='!']:has(Identifier[name='$m'])",
                    message:
                        "[checklist-11] `!!` on an accessor chain checks the proxy object, which is always truthy — use `truthy(...)` (or `expr()` for a compound predicate).",
                },
                {
                    selector: "VariableDeclarator[init.callee.name='expr']",
                    message:
                        "[checklist-12] `expr(...)` hoisted into a variable breaks CxJS reactivity — keep it inline on the JSX prop.",
                },
                {
                    selector:
                        "VariableDeclarator[init.type='MemberExpression']:has(Identifier[name='$m'])",
                    message:
                        "[checklist-12] An accessor chain hoisted into a variable — inline it on the JSX prop.",
                },
                {
                    selector:
                        ":matches(ClassDeclaration, ClassExpression)[superClass.name=/Controller/] MethodDefinition[accessibility='private']",
                    message:
                        "[checklist-15] `private` on a Controller method — CxJS invokes controller methods dynamically; drop the modifier.",
                },
                {
                    selector:
                        ":matches(MethodDefinition[key.name='onInit'], Property[key.name='onInit']) CallExpression[callee.property.name='then']",
                    message:
                        "[checklist-16] `.then()` inside `onInit` — make it an `async` method and `await` instead.",
                },
            ],
        },
    },
];
