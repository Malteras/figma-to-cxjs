import { createFunctionalComponent } from "cx/ui";

import { NoteProps } from "./model";

/**
 * **The "there is nothing here" block** — a heading and one sentence under it,
 * explaining an empty pane instead of leaving it blank.
 *
 * Three places in the product app need to say some version of this, and they are not the
 * same three reasons:
 *
 * - a whole screen that has not been built yet (`../placeholder`, six screens);
 * - one half of a built screen that has never been designed (the device screen's Slots
 *   tab);
 * - an address naming a record that does not exist (the device screen again).
 *
 * The wording differs every time and the block does not. Keeping the markup in one
 * place is what stops the three drifting into three slightly different greys.
 *
 * ## It is not a mapped DS component
 *
 * Nothing in the Telco DS draws this. It is app scaffolding that happens to be reused,
 * so it lives here beside the mapped components without being one of them — no Figma
 * node behind it, no variant set, no showcase entry. If the DS ever draws a real empty
 * state, that node replaces this file rather than adding a variant to it.
 *
 * ## Why it says nothing about where it goes
 *
 * This block carries no `putInto` — the app frame's named spots, see
 * `../../app/content-names.ts`. The screen placing it decides which spot it lands in, and the
 * one-device screen (`../../app/pages/devices/[deviceId]/`) needs two of these inside one
 * spot, switching between them — so a spot name baked in here would be exactly wrong.
 * `../placeholder` is the thin wrapper that adds the spot name for the six screens that
 * all want the same one.
 *
 * ## Both lines are handed in, and both may be live
 *
 * Nothing is derived from the address or the sidebar row: those are separate strings on
 * purpose (see `../../app/navigation.tsx`), and deriving one from another renames a
 * screen the next time an address moves. Both props take a store binding as well as a
 * plain string, because the "no such device" line has to name the device that was asked
 * for.
 *
 * There is no ticket-number prop and no link out. The sentence carries the reference as
 * ordinary text, so a screen whose ticket is closed or renumbered reads as slightly
 * stale rather than pointing somewhere wrong.
 */
export const Note = createFunctionalComponent(({ title, note }: NoteProps) => (
    <div class="p-10">
        <h2 class="text-lg font-medium text-global-text" text={title} />
        <p class="mt-2 text-sm text-global-text-subtle" text={note} />
    </div>
));
