import { createFunctionalComponent } from "cx/ui";

import { socket } from "../sockets";

export interface PlaceholderProps {
    /** the screen's own name, said the same way its crumb trail says it */
    title: string;
    /** one sentence saying what is missing here and where the real thing is coming from */
    note: string;
}

/**
 * **The stand-in body every unbuilt screen shows** — a heading naming the screen and
 * one sentence saying it is not built yet.
 *
 * Seven screens are addressable before any of them is designed (#45), and each one has
 * to look deliberately unfinished rather than empty or broken. The wording is the point:
 * a blank pane reads as a bug, and anything invented — a fake chart, a stub table —
 * reads as progress that has not happened. So each screen says its own name and then
 * says, in as many words, that there is nothing here yet.
 *
 * ## It tags itself into the frame
 *
 * The piece carries its own `putInto` (`../sockets.ts`), so a screen file cannot forget
 * it. That trap is real — an untagged piece is not a type error and not a warning, it
 * simply renders nowhere and the main pane goes blank — and it is worth closing here,
 * where the same tag would otherwise be copied into seven files. Each screen still
 * writes its own crumb trail, which is the other hole and the part that actually differs.
 *
 * ## Both lines are handed in, none is derived
 *
 * The title is written out per screen rather than taken from the address or the sidebar
 * row. Those are separate strings on purpose (see `../navigation.tsx`), and deriving one
 * from another would rename a screen the next time an address moved. The sentence is
 * handed in too, because the screens do not all have the same reason for being empty:
 * six are waiting on a build ticket, and VPN IDs is waiting on a design that does not
 * exist anywhere.
 *
 * There is no ticket-number prop and no link out. The sentence carries the reference as
 * ordinary text, so a screen whose ticket is closed or renumbered reads as slightly
 * stale rather than pointing somewhere wrong.
 *
 * ## One screen deliberately does not use this
 *
 * `./device.tsx` still writes its stand-in body out by hand, because its heading has to
 * name the device out of the address and both props here are plain build-time strings.
 * Widening them to accept a reactive value would add a shape nothing else needs, for one
 * screen whose whole body is replaced by #52 anyway. If that screen is ever still on this
 * pattern once #52 lands, fold it in then rather than generalising ahead of it.
 */
export const Placeholder = createFunctionalComponent(
    ({ title, note }: PlaceholderProps) => (
        <div putInto={socket.body} class="p-10">
            <h1 class="text-lg font-medium text-global-text">{title}</h1>
            <p class="mt-2 text-sm text-global-text-subtle">{note}</p>
        </div>
    ),
);
