/**
 * CHECKLIST.md item 29 — two pieces of one file tagged into the same named hole — as an
 * eslint rule.
 *
 * A named hole holds ONE thing. Tag two pieces with the same name and the second replaces
 * the first, with no error and no warning: the piece simply never appears, which is the same
 * symptom as a misspelt hole name, so the instinct is to go hunting for a typo in a name
 * that is fine. That cost a session on the device screen — `.claude/components-in-context.md`
 * R5, learned on #52.
 *
 * `putInto` and `contentFor` are counted together: cx assigns one to the other before
 * rendering (`cx/src/ui/Widget.tsx:190`), so spelling two claims differently does not make
 * them two holes.
 *
 * The name is compared **as written**, so `putInto={contentName.body}` and `putInto="body"`
 * read as two different holes even when they resolve to the same string. Resolving a
 * constant across modules is not something a rule that reads one file can do, and a rule
 * that guessed would report holes that do not collide.
 *
 * A **candidate**, never a failure: three claims on one name in three mutually exclusive
 * branches are correct and common — `src/components/section/index.tsx` writes
 * `putInto="header"` three times, once per layout variant. Only a person can tell that apart
 * from R5's bug, so the severity is set to `warn` in `eslint.config.mjs`.
 *
 * One report per repeated name, at its first claim — one hole is one problem with one fix.
 */
export const noDuplicatePutInto = {
    meta: {
        type: "problem",
        docs: {
            description: "two pieces tagged into the same named hole — the second replaces the first",
        },
        schema: [],
        messages: {
            duplicate:
                "`{{attribute}}={{name}}` is claimed {{count}} times in this file — a named hole holds one thing, so only the last claim appears. Tag ONE piece and choose inside it, with a `PureContainer` holding the alternatives — unless these claims are mutually exclusive branches, which is legitimate.",
        },
    },

    create: (context) => {
        /** First claim seen and how many claims followed, per hole name as written. */
        const seen = new Map();

        return {
            JSXAttribute(node) {
                if (node.name.type !== "JSXIdentifier") return;
                if (node.name.name !== "putInto" && node.name.name !== "contentFor") return;

                const value = node.value;
                let name;
                if (value?.type === "Literal" && typeof value.value === "string") {
                    name = `"${value.value}"`;
                } else if (value?.type === "JSXExpressionContainer") {
                    name = `{${context.sourceCode.getText(value.expression)}}`;
                } else {
                    return;
                }

                const entry = seen.get(name) ?? { first: node, count: 0 };
                entry.count += 1;
                seen.set(name, entry);
            },

            "Program:exit"() {
                for (const [name, { first, count }] of seen) {
                    if (count < 2) continue;
                    context.report({
                        node: first,
                        messageId: "duplicate",
                        data: { attribute: first.name.name, name, count },
                    });
                }
            },
        };
    },
};
