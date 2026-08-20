import { createFunctionalComponent, StringProp } from "cx/ui";

export interface NoteProps {
    /** the heading — usually the screen's own name, said the way its crumb trail says it */
    title: StringProp;
    /** one sentence saying what is missing and why */
    note: StringProp;
}

/**
 * **The "there is nothing here" block** — a heading and one sentence under it,
 * explaining an empty pane instead of leaving it blank.
 *
 * Three places in the app need to say some version of this, and they are not the same
 * three reasons:
 *
 * - a whole screen that has not been built yet (`./placeholder.tsx`, six screens);
 * - one half of a built screen that has never been designed (the device screen's Slots
 *   tab);
 * - an address naming a record that does not exist (the device screen again).
 *
 * The wording differs every time and the block does not. Keeping the markup in one
 * place is what stops the three drifting into three slightly different greys.
 *
 * ## Why it says nothing about where it goes
 *
 * This block carries no `putInto` (see `../sockets.ts` for what that is). The screen
 * placing it decides which of the frame's holes it lands in, and the one-device screen
 * (`./devices/[deviceId]/`) needs
 * two of these inside one hole, switching between them — so a hole name baked in here
 * would be exactly wrong. `./placeholder.tsx` is the thin wrapper that adds the hole
 * name for the six screens that all want the same one.
 *
 * ## Both lines are handed in, and both may be live
 *
 * Nothing is derived from the address or the sidebar row: those are separate strings on
 * purpose (see `../navigation.tsx`), and deriving one from another renames a screen the
 * next time an address moves. Both props take a store binding as well as a plain string,
 * because the "no such device" line has to name the device that was asked for.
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
