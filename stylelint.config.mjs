/**
 * The SCSS rules from `.claude/cxjs/CHECKLIST.md`, expressed on the stylesheet's syntax
 * tree via stylelint.
 *
 * `npm run check` (tools/check) is the caller: it lints changed `.scss` files through
 * this config and reports each hit under its checklist id — the mapping lives in
 * `tools/check/rules/stylelint.mjs`. Reading the tree instead of the text is what makes
 * a commented-out `// padding: 12px` invisible here: a comment holds no declarations,
 * which is the tree-level version of the `sed 's://.*::'` the manual greps use.
 *
 * Deliberately absent: checklist item 24 ("a declaration inside a mod/state rule
 * identical to its base"). Deciding which rule is a mod's base and comparing their
 * declarations is a custom plugin, not configuration — it stays an assisted human line
 * (see issue #81).
 */
export default {
    customSyntax: "postcss-scss",
    plugins: [
        "./tools/check/stylelint/no-overprecise-rem.mjs",
        "./tools/check/stylelint/class-naming.mjs",
    ],
    rules: {
        // Item 18 — hardcoded values. Two stock rules, one checklist line: hex colours
        // and raw px sizes both mean "a design token exists for this, use it".
        "color-no-hex": [true, { message: "hardcoded hex colour — use a design token" }],
        "unit-disallowed-list": [
            ["px"],
            { message: "hardcoded px value — use a design token" },
        ],

        // Item 19 — the one custom plugin: no stock rule reads a number's precision.
        "local/no-overprecise-rem": true,

        // Item 23 — the shape half of the naming rules, as the second custom plugin. The
        // stock `selector-class-pattern` never resolves Sass concatenation nesting
        // (`.navbar { &_menuitem {} }`), which is how this repo writes nearly all of its
        // SCSS — it would report the dominant shape as clean without checking it. The
        // pattern, the cx-class exemption, and what a pattern cannot see are documented
        // in the plugin itself.
        "local/class-naming": true,
    },
};
