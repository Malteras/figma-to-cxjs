import { createFunctionalComponent, PureContainer } from "cx/ui";

import { contentName } from "../../app/content-names";
import { Note } from "../note";
import { PlaceholderProps } from "./model";

/**
 * **The stand-in body an unbuilt screen shows** — the shared "nothing here yet" block
 * (`../note`), already tagged for the app frame's body spot.
 *
 * Six screens are addressable before any of them is designed (#45), and each one has to
 * look deliberately unfinished rather than empty or broken. The wording is the point: a
 * blank pane reads as a bug, and anything invented — a fake chart, a stub table — reads
 * as progress that has not happened. So each screen says its own name and then says, in
 * as many words, that there is nothing here yet.
 *
 * ## All this adds to the block is the spot name
 *
 * The piece carries its own `putInto` (`../../app/content-names.ts`), so a screen file cannot
 * forget it. That trap is real — an untagged piece is not a type error and not a warning,
 * it simply renders nowhere and the main pane goes blank — and it is worth closing here,
 * where the same tag would otherwise be copied into six files. Each screen still writes
 * its own crumb trail, which is the other spot and the part that actually differs.
 *
 * The block itself knows nothing about spots, because the device screen puts two of them
 * in one spot and switches between them. See `../note`.
 *
 * ## It reaches back into the app, and that is the one thing to watch
 *
 * The spot names live with the app (`../../app/content-names.ts`), so this file — sitting in
 * the components folder — imports from the app surface, which nothing else here does.
 * That is the price of keeping the tag in one place instead of in six screen files. If a
 * second thing in this folder ever needs the app, move `content-names.ts` somewhere neither
 * side owns rather than adding a second import like this one.
 *
 * ## One screen does not use this
 *
 * `../../app/pages/devices/[deviceId]/` is built (#52), so it has a real body. It still
 * reaches for the block underneath — twice, for its undesigned Slots half and for an
 * address naming no device — but it places those itself, because both share the body spot
 * with the real content.
 */
export const Placeholder = createFunctionalComponent(
    ({ title, note }: PlaceholderProps) => (
        // The tag goes on a `PureContainer` rather than on `Note` itself: `putInto` is a
        // widget prop, and a functional component is not a widget — it expands into one
        // while the tree is walked, and props it does not declare go nowhere. The
        // container emits no element of its own, so nothing is added to the page.
        <PureContainer putInto={contentName.body}>
            <Note title={title} note={note} />
        </PureContainer>
    ),
);
