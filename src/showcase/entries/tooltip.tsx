import { createFunctionalComponent } from "cx/ui";
import { Button } from "cx/widgets";

import { Section } from "../../components/section";

/**
 * Showcase entry for the DS **Tooltip** — mapped onto CxJS's `Tooltip` overlay
 * (`.cxb-tooltip`; kind-1 leaf → widget, names align). A tooltip is not placed in
 * markup; it's attached to any element via the universal `tooltip` prop, and cx
 * renders/position it into the overlay layer at runtime.
 *
 * Source of truth: the DS "Tooltips" page (file `YNlF4oqlgUjnRPRW7AWVZg`, node
 * `420:1101`) — the `Tooltip` component set `420:1102`. Its single variant axis is
 * `Placement = Top · Bottom · Left · Right · Error`, which is really TWO concepts:
 *
 *   • **Top / Bottom / Left / Right → the runtime `placement` prop**, not CSS mods.
 *     cx positions the surface + arrow itself: DS Top→`up`, Bottom→`down`,
 *     Left→`left`, Right→`right`. (A tooltip is one surface shown in four positions,
 *     never four styled variants — §3.)
 *   • **Error → cx's built-in `mod="error"`** (§4 path (a): same concept, cx already
 *     ships it, already token-wired via the `tooltipError*` keys in #15). No new mod.
 *
 * Styling is token-driven (issue #15 `cx-tooltip/*` layer in tailwind.css): a FIXED
 * opaque `#343638` surface with fixed `#fafafa` text (remapped from #15's inverting
 * `overlay-background-inverse` / `global-text-inverse` to match the DS node, which is
 * opaque `#343638` · 100% in both modes), `radius/sm` (10) corners, 8px padding, a 4px
 * arrow, border 0. The `elevation/50` DROP shadow comes via the tooltip→overlay shadow
 * cascade (src/index.tsx) but re-pointed at `--shadow-50-drop` in theme/overrides/
 * tooltip.scss to drop the inner-highlight the DS tooltip effect doesn't have. The
 * DS effect's 14px BACKGROUND_BLUR is intentionally NOT applied — the opaque fill
 * makes it invisible in the DS render.
 *
 * §6 audit (strict-strip NOT chosen — "keep fade + scale" per the mapping decision):
 * cx's scale-in/out enter animation + opacity fade are retained (standard tooltip UX;
 * likely matches the DS prototype motion the MCP can't read — flagged un-verified,
 * like the Button transition). cx's `border` is already nulled by the token layer
 * (`--cx-tooltip-border-width: 0` + transparent), so no state leaks to strip.
 *
 * cx's tooltip ops are opt-in — `enableTooltips()` is called in src/index.tsx.
 */
type PlacementDemo = {
    /** cx placement value */
    cx: string;
    /** DS variant name (display) */
    ds: string;
};

const placements: PlacementDemo[] = [
    { cx: "up", ds: "Top" },
    { cx: "down", ds: "Bottom" },
    { cx: "left", ds: "Left" },
    { cx: "right", ds: "Right" },
];

export const TooltipShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Tooltip</h1>
            <p class="text-sm text-global-text-subtle">
                Leaf → CxJS <code>Tooltip</code>, attached via the universal{" "}
                <code>tooltip</code> prop. The DS <code>Placement</code> axis
                splits into the runtime <code>placement</code> prop (Top/Bottom/
                Left/Right) and cx's built-in <code>mod="error"</code>. One
                translucent inverse-overlay surface with an <code>elevation/50</code>{" "}
                shadow, a 14px backdrop blur, a 4px arrow, and <code>radius/sm</code>{" "}
                (10px) corners.
            </p>
        </header>

        {/* The Section IS the box, so each demo cell keeps only the vertical room an
            always-visible tooltip needs — the trigger chips stay styled, since they
            are the hover TARGETS, not surfaces. */}
        <Section title="Placement — always visible">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    The same tooltip surface, positioned on each of the four DS sides.
                    Shown with <code>alwaysVisible</code> so all four render at once.
                </p>
                <div class="grid grid-cols-2 gap-6">
                    {placements.map((p) => (
                        <div class="flex items-center justify-center py-16">
                            <span
                                class="inline-flex items-center justify-center px-3 py-2 rounded-md bg-surface-background border border-global-border text-sm font-medium text-global-text"
                                text={`Placement: ${p.ds}`}
                                tooltip={{
                                    text: `Tooltip on ${p.ds.toLowerCase()}`,
                                    placement: p.cx,
                                    alwaysVisible: true,
                                }}
                            />
                        </div>
                    ))}
                </div>
            </div>
        </Section>

        <Section title="Error mod — always visible">
            <div class="flex flex-col gap-3">
                <p class="text-sm text-global-text-subtle">
                    DS <code>Placement=Error</code> → cx <code>mod="error"</code>: the
                    surface, arrow, and text recolour to the <code>danger/*</code>{" "}
                    tokens.
                </p>
                <div class="flex items-center justify-center py-16">
                    <span
                        class="inline-flex items-center justify-center px-3 py-2 rounded-md bg-surface-background border border-global-border text-sm font-medium text-global-text"
                        text="Error state"
                        tooltip={{
                            text: "Something went wrong",
                            mod: "error",
                            placement: "up",
                            alwaysVisible: true,
                        }}
                    />
                </div>
            </div>
        </Section>

        <Section title="Live — hover">
            <div class="flex flex-col items-start gap-3">
                <p class="text-sm text-global-text-subtle">
                    Real behaviour: hover the button and the tooltip fades + scales in
                    after a short delay, then follows cx's placement fallback order.
                </p>
                <Button
                    mod="primary"
                    text="Hover me"
                    tooltip="Tooltips fade + scale in on hover"
                />
            </div>
        </Section>
    </div>
));
