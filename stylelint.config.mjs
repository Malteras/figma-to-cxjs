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
 * Item 24 ("a declaration inside a mod/state rule identical to its base") is the third
 * custom plugin, and the one rule here configured as a WARNING: a repeat can be deliberate,
 * so the plugin lists candidates and a person gives the verdict. A warning never touches
 * the exit code — a warning that fails the run gets suppressed, and a suppressed warning
 * stops being read.
 */
export default {
    customSyntax: "postcss-scss",
    plugins: [
        "./tools/check/stylelint/no-overprecise-rem.mjs",
        "./tools/check/stylelint/class-naming.mjs",
        "./tools/check/stylelint/no-duplicate-in-mod.mjs",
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

        // Item 24 — the assisted one. `severity: "warning"` is what keeps it out of the
        // exit code; the checker prints it as WARN.
        "local/no-duplicate-in-mod": [true, { severity: "warning" }],
    },
};
