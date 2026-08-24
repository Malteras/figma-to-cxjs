/**
 * CHECKLIST.md item 13 — something created or refactored in this diff with no JSDoc — as
 * an eslint rule.
 *
 * A warning, never a failure, because the rule cannot see the diff: it sees a file, and
 * the checker only hands it files the diff touched. So every undocumented export in a
 * changed file is a CANDIDATE — the person reading the warning knows whether this diff
 * created the symbol, refactored it, or merely brushed past it, and only the first two
 * owe a JSDoc.
 *
 * Only exported declarations are read. An internal helper documents itself or not as its
 * author sees fit; the convention ("always add JSDoc when creating/refactoring
 * components") is about the surface other files import. A bare re-export
 * (`export { name }`) declares nothing at the export site and is skipped.
 */

const nameOf = (declaration) => {
    if (declaration.id?.name) return declaration.id.name;
    if (declaration.declarations?.[0]?.id?.name) return declaration.declarations[0].id.name;
    return "this export";
};

export const requireJsdocOnExports = {
    meta: {
        type: "suggestion",
        docs: {
            description: "an exported symbol with no JSDoc — candidate, the diff decides",
        },
        schema: [],
        messages: {
            undocumented:
                "exported `{{name}}` has no JSDoc — if this diff created or refactored it, write one. A symbol the diff only brushed past owes nothing.",
        },
    },

    create: (context) => {
        const documented = (node) =>
            context.sourceCode
                .getCommentsBefore(node)
                .some((comment) => comment.type === "Block" && comment.value.startsWith("*"));

        const checkExport = (node) => {
            if (!node.declaration) return; // a bare re-export list declares nothing here
            if (documented(node)) return;

            context.report({
                node,
                messageId: "undocumented",
                data: { name: nameOf(node.declaration) },
            });
        };

        return {
            ExportNamedDeclaration: checkExport,
            ExportDefaultDeclaration: checkExport,
        };
    },
};
