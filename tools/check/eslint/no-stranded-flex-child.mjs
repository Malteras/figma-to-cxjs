/**
 * CHECKLIST.md item 4 — a `flex-none` / `flex-1` / `shrink-0` whose parent is no longer a
 * flex container — as an eslint rule.
 *
 * A warning, never a failure: the rule can only read what is literally in this file. A
 * parent whose classes are computed, a parent that is a component, or a parent outside
 * this expression may well be a flex container — so the rule warns only when the parent is
 * a raw element right here, and even then a person gives the verdict.
 *
 * **A parent carrying any component class is left alone**, because in this repo layout
 * comes from a stylesheet as often as from a utility: `.alert_body` is a flex container and
 * says so only in `alert/index.scss`, which this rule cannot read. Warning there would be
 * wrong, and a wrong warning is worse than a missing one — it teaches the reader to skip
 * the whole tier. So the parent is judged only when every class it carries is a utility,
 * i.e. when its layout is fully visible right here.
 */

/** A utility class: a Tailwind-shaped token (`gap-2`, `md:flex`) or a bare one we know. */
const BARE_UTILITIES = new Set([
    "flex",
    "grid",
    "block",
    "inline",
    "hidden",
    "contents",
    "relative",
    "absolute",
    "fixed",
    "sticky",
    "static",
    "truncate",
    "italic",
    "underline",
    "border",
    "rounded",
    "container",
]);

const isUtility = (token) =>
    token.includes("-") || token.includes(":") || BARE_UTILITIES.has(token);

/** The utilities that only mean something inside a flex container. */
const FLEX_CHILD = new Set(["flex-none", "flex-1", "shrink-0"]);

/** A class string that makes the element a flex or grid container. */
const CONTAINER = /(^|\s)(inline-)?(flex|grid)(\s|$)/;

/** The literal class string on an element, or null when there is none or it is computed. */
function literalClass(node) {
    const attr = node.openingElement.attributes.find(
        (a) => a.type === "JSXAttribute" && (a.name.name === "class" || a.name.name === "className"),
    );
    if (!attr) return null;
    return attr.value?.type === "Literal" && typeof attr.value.value === "string"
        ? attr.value.value
        : undefined; // present but computed — unknowable
}

const nearestParentElement = (node) => {
    for (let parent = node.parent; parent; parent = parent.parent) {
        if (parent.type === "JSXElement") return parent;
    }
    return null;
};

export const noStrandedFlexChild = {
    meta: {
        type: "suggestion",
        docs: {
            description: "a flex-child utility whose parent is not a flex container",
        },
        schema: [],
        messages: {
            stranded:
                "`{{utility}}` sits under `<{{parent}}>` whose classes ({{parentClass}}) do not make it a flex container — delete the utility, or restore the flex parent. Confirm by eye: the parent's layout may come from somewhere this file cannot show.",
        },
    },

    create: (context) => ({
        JSXElement(node) {
            const own = literalClass(node);
            if (typeof own !== "string") return;

            const utility = own.split(/\s+/).find((token) => FLEX_CHILD.has(token));
            if (!utility) return;

            const parent = nearestParentElement(node);
            if (!parent) return;
            const parentName = parent.openingElement.name?.name;
            // A component parent renders markup this file cannot see.
            if (!parentName || /^[A-Z]/.test(parentName)) return;

            const parentClass = literalClass(parent);
            // Computed classes are unknowable, and so is a parent with no class of its own
            // — a descendant selector in a stylesheet could be laying it out.
            if (typeof parentClass !== "string") return;
            if (CONTAINER.test(parentClass)) return;
            // A component class means the parent's layout lives in SCSS, out of sight.
            if (!parentClass.split(/\s+/).filter(Boolean).every(isUtility)) return;

            context.report({
                node: node.openingElement,
                messageId: "stranded",
                data: { utility, parent: parentName, parentClass: `"${parentClass}"` },
            });
        },
    }),
};
