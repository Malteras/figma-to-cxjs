import { createFunctionalComponent } from "cx/ui";

import { TagProps } from "./model";

/**
 * Catalog **Tag** — the Telco DS "Tag" (section `201:636` → set `204:654`,
 * `Mod = Default | Positive | Warrning | Danger`). See `model.ts` for the kind-3
 * rationale and the §7 prop drops.
 *
 * A static, non-interactive status chip: an inline pill carrying a leading dot + a
 * label, both taking the mod's `{mod}/text` colour (dot inherits via `currentColor`)
 * over the mod's `{mod}/background-subtle` fill.
 *
 * Tag is a **kind-3 plain `<div>`, not a cx widget**, so the DS variant is a **BEM mod
 * class**, NOT the cx `mod=` prop (which would emit `.cxm-<mod>` on a `baseClass` this
 * block doesn't have — see css-conventions "widget mod vs kind-3 BEM mod"). The class
 * is the array `[mod, "tag"]`: cx's class resolver drops the falsy `mod`, so `Default`
 * (no mod) → `.tag` and e.g. `positive` → `.positive.tag` (mod before the block, per
 * naming) — no `"undefined"` leak, no ternary.
 *
 * §7: the leading glyph defaults to the DS status dot (the user's "semantic status
 * dot" choice) and is overridable via `icon`. The dot is NOT a registered cx icon —
 * it is a plain CSS circle (`.tag_dot`, `border-radius: 50%` + `currentColor`): a
 * filled disc is a CSS primitive, and it is not on the DS Icons page (`41:68`), so it
 * must not be an icon.
 */
export const Tag = createFunctionalComponent(
    ({ text, mod, icon, className }: TagProps) => (
        <div class={[mod, "tag"]} className={className}>
            {icon ?? <span class="tag_dot" aria-hidden="true" />}
            {/*
                `text=` rather than a child: the label may be a store binding (a status
                read off a record), and a binding handed in as a CHILD is a config object
                cx would try to render as a widget rather than a value to print.
            */}
            <span class="tag_label" text={text} />
        </div>
    ),
);
