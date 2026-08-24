/** What to write instead, per suffix, naming the attribute that was actually written. */
const TYPED_FORM = {
    bind: (attr) => `Use a typed accessor chain: \`${attr}={$m.field}\`.`,
    tpl: (attr) => `Use the typed template helper: \`${attr}={tpl($m.a, $m.b, "{0} ({1})")}\`.`,
    expr: (attr) =>
        `Use the typed expression helper: \`${attr}={expr($m.active, (active) => …)}\` — or a helper like \`truthy()\` / \`equal()\` where one fits.`,
};

/**
 * CHECKLIST.md item 5 — the `-expr` / `-bind` / `-tpl` suffix props — as an eslint rule.
 *
 * This build is TS-first with no CxJS transform plugin, so `text-bind="$page.name"`
 * typechecks and then does nothing at runtime: it leaks to the DOM as a dead attribute and
 * the binding silently never happens.
 *
 * This is the one checklist rule that cannot be a `no-restricted-syntax` selector, because
 * what the message points at matters as much as the catch: it names the offending attribute
 * rather than a stock one — telling someone who wrote `aria-label-bind` to write `text={…}`
 * just moves the violation. A selector's message is a fixed string; naming the attribute
 * takes a rule.
 *
 * Reading the syntax tree (rather than the text scan this rule migrated from) means a
 * comment or a string literal that merely mentions one of these props no longer trips it.
 */
export const noSuffixProps = {
    meta: {
        type: "problem",
        docs: {
            description: "suffix props (-expr / -bind / -tpl) silently no-op in this build",
        },
        schema: [],
        messages: {
            suffixProp:
                "`{{attribute}}-{{suffix}}` never runs in this build — it leaks to the DOM as a dead attribute. {{fix}}",
        },
    },

    create: (context) => ({
        JSXAttribute(node) {
            if (node.name.type !== "JSXIdentifier") return;

            const match = node.name.name.match(/^([A-Za-z_$][\w$-]*)-(expr|bind|tpl)$/);
            if (!match) return;

            const [, attribute, suffix] = match;
            context.report({
                node,
                messageId: "suffixProp",
                data: { attribute, suffix, fix: TYPED_FORM[suffix](attribute) },
            });
        },
    }),
};
