/**
 * CHECKLIST.md item 3 — the same class string written three or more times in one file —
 * as an eslint rule.
 *
 * Three identical copies of one class string means the styling belongs on the component
 * that owns those elements, written once, not spelled out per element. This needs a rule
 * rather than a `no-restricted-syntax` selector because the verdict is a count across the
 * whole file, not a property of any single node.
 *
 * `class` and `className` spellings of the same string are counted together — they render
 * to the same attribute, and splitting a string across the two spellings must not reset
 * the count. Only literal strings are counted: a computed class (`expr(...)`, a template)
 * is not a copy of anything.
 *
 * One report per repeated string, at its first occurrence — one string is one problem
 * with one fix, and a report on every copy would say the same thing N times.
 */
export const noRepeatedClassStrings = {
    meta: {
        type: "problem",
        docs: {
            description: "the same class string written 3+ times in one file",
        },
        schema: [],
        messages: {
            repeated:
                '`"{{value}}"` is written {{count}} times in this file — move it into the component that owns those elements.',
        },
    },

    create: (context) => {
        /** First node seen and total copies, per exact class string. */
        const seen = new Map();

        return {
            JSXAttribute(node) {
                if (node.name.type !== "JSXIdentifier") return;
                if (node.name.name !== "class" && node.name.name !== "className") return;
                if (node.value?.type !== "Literal" || typeof node.value.value !== "string")
                    return;

                const entry = seen.get(node.value.value) ?? { first: node, count: 0 };
                entry.count += 1;
                seen.set(node.value.value, entry);
            },

            "Program:exit"() {
                for (const [value, { first, count }] of seen) {
                    if (count < 3) continue;
                    context.report({
                        node: first,
                        messageId: "repeated",
                        data: { value, count },
                    });
                }
            },
        };
    },
};
