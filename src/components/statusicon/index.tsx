import { createFunctionalComponent } from "cx/ui";

import { StatusIconProps } from "./model";

/**
 * Catalog **StatusIcon** — the Telco DS "Status Icon" (renamed from the mis-named DS
 * "Tree icons"; section `4565:802` → set `4568:672`, `Mod = Default | Positive |
 * Warrning | Danger`). See `model.ts` for the rename, the fixed-pair shape decision, the
 * kind-3 rationale, and the swappable-glyph note.
 *
 * A static, non-interactive **segmented pill**: a neutral left "type" chip + a right
 * "status" chip tinted by `mod`. Each chip rounds only its outer corners and is square
 * where they meet (a 1px `space/00` seam), so the pair reads as one pill
 * (`get_design_context` truth; pitfalls P9). The glyphs inherit the chip colour via
 * `currentColor`.
 *
 * StatusIcon is a **kind-3 plain `<div>`, not a cx widget**, so the DS variant is a **BEM
 * mod class**, NOT the cx `mod=` prop. The mod tints only the status chip, so it joins
 * that element's class array — `[mod, "statusicon_status"]`: cx's resolver drops the
 * falsy `mod`, so `Default` → `.statusicon_status` and e.g. `positive` →
 * `.positive.statusicon_status` (mod before the element, per naming) — no `"undefined"`
 * leak, no ternary.
 */
export const StatusIcon = createFunctionalComponent(
    ({ typeIcon, statusIcon, mod, className }: StatusIconProps) => (
        <div class="statusicon" className={className}>
            <span class="statusicon_type">{typeIcon}</span>
            <span class={[mod, "statusicon_status"]}>{statusIcon}</span>
        </div>
    ),
);
