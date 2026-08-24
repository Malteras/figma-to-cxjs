/**
 * CHECKLIST.md item 2 — a container holding exactly one child — as an eslint rule.
 *
 * This rule only LISTS candidates; it is configured as a warning, never a failure. The
 * verdict depends on the child's type: a raw element always takes `class`, a functional
 * component takes `className` only if it declares the prop, and `visible` is inherited by
 * everything. A machine can see "one wrapper, one child"; whether the child can carry the
 * wrapper's props needs a person (or another file).
 *
 * What never fires:
 * - A spacer — an element with no children at all wraps nothing.
 * - A wrapper with any prop beyond `class` / `className` / `visible` / `if` — an
 *   `onClick`, a `text`, a `style` means the element is doing its own work.
 * - A wrapper carrying a class around `Repeater` / `PureContainer` / `DataProxy` /
 *   `Restate` / `ContentPlaceholder` — those render no DOM element, so the class has
 *   nowhere else to land (and for `Repeater` the wrapper is the rows' layout context).
 * - A capitalized component as the wrapper (except `PureContainer`) — its single child may
 *   be its content model, not a wrapping smell.
 */

/** Props a wrapper exists to carry — everything else means it does real work. */
const MOVABLE = new Set(["class", "className", "visible", "if"]);

/** Widgets that render no DOM element — a class on the wrapper around one is load-bearing. */
const NON_VISUAL = new Set([
    "Repeater",
    "PureContainer",
    "DataProxy",
    "Restate",
    "ContentPlaceholder",
]);

/** A child that counts: an element, or any non-blank text / expression content. */
const meaningful = (node) =>
    node.type === "JSXElement" ||
    node.type === "JSXFragment" ||
    node.type === "JSXExpressionContainer" ||
    (node.type === "JSXText" && node.value.trim() !== "");

const elementName = (node) =>
    node.openingElement?.name?.type === "JSXIdentifier" ? node.openingElement.name.name : null;

export const noSingleChildWrapper = {
    meta: {
        type: "suggestion",
        docs: {
            description: "a container holding exactly one child — candidate for deletion",
        },
        schema: [],
        messages: {
            wrapper:
                "`<{{wrapper}}>` holds exactly one child — if `<{{child}}>` can carry the wrapper's props itself, delete the wrapper. It can, unless it is a non-visual widget or a functional component without a `className` prop.",
        },
    },

    create: (context) => ({
        JSXElement(node) {
            const wrapper = elementName(node);
            if (!wrapper) return;
            // Only a raw element or PureContainer is a wrapping smell; another component's
            // single child may be its content model.
            if (/^[A-Z]/.test(wrapper) && wrapper !== "PureContainer") return;

            const children = node.children.filter(meaningful);
            if (children.length !== 1 || children[0].type !== "JSXElement") return;

            const attributes = node.openingElement.attributes;
            const movableOnly = attributes.every(
                (attr) => attr.type === "JSXAttribute" && MOVABLE.has(attr.name.name),
            );
            if (!movableOnly) return;

            const child = elementName(children[0]);
            const carriesClass = attributes.some(
                (attr) => attr.name?.name === "class" || attr.name?.name === "className",
            );
            if (carriesClass && NON_VISUAL.has(child)) return;

            context.report({
                node: node.openingElement,
                messageId: "wrapper",
                data: { wrapper, child: child ?? "..." },
            });
        },
    }),
};
