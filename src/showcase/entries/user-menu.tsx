import { createModel } from "cx/data";
import { createFunctionalComponent, tpl, truthy } from "cx/ui";
import { PrivateStore } from "cx/widgets";

import { Section } from "../../components/section";
import { UserMenu } from "../../components/user-menu";

/**
 * Showcase entry for the Telco DS **User Manu** — the sidebar's profile row (frame
 * `662:4601`, states `Idle` / `Hover` / `Active`). Mapped as a kind-3 catalog component
 * composing `Avatar` (see `components/user-menu/model.ts`).
 *
 * The DS layer is misspelled "User Manu". Nothing user-facing carries that typo — the nav
 * row, this heading and the code all read "User Menu"; the DS spelling is recorded in
 * `components/user-menu/model.ts` so the node stays findable. Agreed with the user before
 * implementation (issue #22).
 *
 * 🚩 MANDATORY STATES (pitfalls P6): the DS set ships **Idle, Hover and Active only — no
 * focus state**. The row therefore carries the catalog's standard keyboard ring, which is
 * our addition and not a DS reading. Routed to the UI designer Marko Sikirica.
 */
const { $local } = createModel<{
    $local: {
        /** how many times the demo row has been pressed */
        pressCount: number;
    };
}>();

// Inline SVG silhouette used as the demo "photo" — a durable placeholder (no expiring
// Figma export URL, no network dependency). Not an inline style; it's an <img src>.
const demoPhoto =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23d4d4d8'/%3E%3Ccircle cx='20' cy='16' r='7' fill='%23a1a1aa'/%3E%3Cpath d='M6 38c0-8 6-12 14-12s14 4 14 12' fill='%23a1a1aa'/%3E%3C/svg%3E";

export const UserMenuShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">User Menu</h1>
            <p class="text-sm text-global-text-subtle">
                The profile row at the bottom of the sidebar, made interactive — an avatar
                beside a semibold title over a regular name, inside one control. It rests
                with no fill at all, so the sidebar shows straight through it, and tints
                on hover and while pressed. It is <em>not</em> the static{" "}
                <code>UserBlock</code> with a hover added — the DS row is tighter (4px
                gap), centred, and stacks its two lines flush.
            </p>
        </header>

        <Section title="As the node draws it">
            <p class="mb-3 text-sm text-global-text-subtle">
                Hover it and hold the mouse down to see the DS's two canvas shades. Tab to
                it for the focus ring — which the DS does not draw (see below).
            </p>
            <div class="flex max-w-xs flex-col gap-2">
                <UserMenu image={demoPhoto} title="Title" name="Name Surname" />
                <UserMenu initials="N" title="Title" name="Name Surname" />
            </div>
        </Section>

        <Section title="Live — the press reaches the caller">
            <PrivateStore>
                <div class="flex flex-col items-start gap-3">
                    <p class="text-sm text-global-text-subtle">
                        In the DS, pressing this row opens a dropdown holding "Light Theme"
                        and "Dark Theme". That overlay is the caller's business — the
                        component reports the press and nothing more. The catalog's own
                        sidebar wires it to the light/dark flip.
                    </p>
                    <div class="flex w-full max-w-xs items-center gap-3">
                        <UserMenu
                            initials="N"
                            title="Title"
                            name="Name Surname"
                            onClick={(e, { store }) => {
                                store.update(
                                    $local.pressCount,
                                    (count: number) => (count ?? 0) + 1,
                                );
                            }}
                        />
                        <span
                            class="text-sm whitespace-nowrap text-global-text-subtle"
                            text={tpl($local.pressCount, "pressed {0} ×")}
                            visible={truthy($local.pressCount)}
                        />
                    </div>
                </div>
            </PrivateStore>
        </Section>

        <Section title="🚩 The DS ships no focus state">
            <p class="text-sm text-global-text-subtle">
                The node has three variants — Idle, Hover and Active — and no focus
                variant. Focus is not optional, so the row carries the same keyboard ring
                as every other row in the catalog: a 1px gap in the surface colour, then
                2px of the accent. That ring is ours, not the design system's, and the gap
                has been routed to the UI designer Marko Sikirica.
            </p>
        </Section>
    </div>
));
