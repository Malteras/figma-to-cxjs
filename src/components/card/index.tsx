import { createFunctionalComponent } from "cx/ui";

import { CardProps } from "./model";

/**
 * Catalog **Card** — the Telco DS "Card" (node `249:413`). A flat bordered box with
 * an open content slot; no header, no shadow (that's the Section's job). Built
 * standalone (kind-3) rather than as a Section mod — decided with the user.
 *
 * The DS `Mod` axis (`Subtle` / `Neutral`) is a build-time style prop, not
 * interaction state, so it maps to a static modifier class (`.neutral.card`); the
 * fill/border tokens live in `index.scss`. `mod` is a plain prop (not a reactive
 * accessor), so the class string is resolved once at build time.
 */
export const Card = createFunctionalComponent(
    ({ mod = "subtle", children, className }: CardProps) => (
        <div
            class={mod === "neutral" ? "neutral card" : "subtle card"}
            className={className}
        >
            {children}
        </div>
    ),
);
