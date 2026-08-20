import {
    computable,
    createFunctionalComponent,
    equal,
    falsy,
    History,
    PureContainer,
    truthy,
} from "cx/ui";
import { Repeater, Tab } from "cx/widgets";

import { Breadcrumbs } from "../../../../components/breadcrumbs";
import { BreadcrumbItem } from "../../../../components/breadcrumbs/model";
import { Note } from "../../../../components/note";
import { PanelHeader } from "../../../../components/panel-header";
import { Tabbar } from "../../../../components/tabbar";
import { Tag } from "../../../../components/tag";
import { contentName } from "../../../content-names";
import { DETAILS_TAB, DevicePageController, SLOTS_TAB } from "./controller";
import { $device, ReadoutProps } from "./model";

/** The device list this screen was drilled into from — the back arrow's and the parent crumb's one target. */
const DEVICE_LIST = "~/devices";

/**
 * One of the three labelled readouts under the heading — a small grey label with its
 * value directly beneath.
 *
 * This is the DS "Labeled Container" (`1883:3947`), which nobody has mapped into the
 * catalog yet. It is written out here rather than added to the catalog on the way past,
 * because a catalog component is its own piece of work — its own node inspection, its
 * own variants, its own showcase entry. Three uses on one screen do not justify
 * inventing one, and when that ticket does land this is the thing it replaces.
 *
 * The value is a slot rather than a string because the third readout is not text: the
 * design draws Status as a `Tag`.
 */
const Readout = createFunctionalComponent(({ label, children }: ReadoutProps) => (
    <div class="flex flex-col items-start">
        <div
            class="text-body-md text-global-text-subtle"
            text={label}
        />
        <div class="flex items-start gap-1">{children}</div>
    </div>
));

/**
 * **One device** — the detail screen at `~/devices/:deviceId`, built from the design's
 * `Device` (`781:2505`) and `Device/Slots` (`1865:2518`) frames.
 *
 * The folder is named after the piece of the address it matches, and it sits inside the
 * device list's folder because its address sits inside the list's address
 * (`../index.tsx` is `~/devices`). Folder depth follows address depth, so the path
 * spells the address. The two screens share the folder tree and nothing else — separate
 * markup, separate controller, separate branch of the store.
 *
 * The screen fills all three of the frame's named spots (`../../../content-names.ts`): the
 * crumb trail at the left of the top strip, the heading block inside that same card below
 * the trail, and the field list under the whole card. Nothing is handed down to the frame
 * — each piece carries the name of the spot it belongs in.
 *
 * ## The heading block is inside the card, not above the body
 *
 * The title, its chevron, the chassis line and the three readouts sit in the top card
 * together with the crumb trail, and so does the Details/Slots switch. That is what the
 * third spot is for (#52). Putting them in the body spot instead would have dropped
 * them onto the pane below the card's edge — the wrong surface, one step down the
 * stack of backgrounds — and every later screen with a heading would have copied it.
 *
 * The heading's chevron is handed a flag from this screen's own store rather than left
 * to keep one privately. A `PanelHeader` left to itself builds an isolated sub-store,
 * and everything inside it — here, the three readouts reading the device — would be cut
 * off from this model and read back nothing.
 *
 * ## The device comes from a hand-written list
 *
 * There is no backend and no API in this repo, so the records are a hand-written file
 * (`../../../data/devices.ts`) that the device list (#33) reads too. The address carries
 * the device's name; the controller (`./controller.ts`) looks it up.
 *
 * **A name that matches nothing gets said out loud.** Any string can land in the
 * address — a typo, a stale bookmark, a link to a device since decommissioned — and the
 * screen then shows a short "no device" line where the details would be, with the trail
 * and the back arrow still working so there is a way out. It does NOT draw a heading
 * for a device nobody has, which is what it used to do while the body was a stand-in
 * (settled with the user, 2026-08-19).
 *
 * ## Details and Slots are NOT two addresses
 *
 * The design's "Device" and "Device/Slots" frames are one screen with a two-button
 * switch, not two destinations: everything above the switch — trail, back arrow,
 * heading, readouts, sidebar highlight — is identical in both. The user settled the
 * rest on 2026-08-18: the switch stays out of the address, so there is ONE address per
 * device and arriving always shows Details. Deliberately no `~/devices/:deviceId/slots`
 * route — the absence is the decision, and re-adding one would quietly reverse it.
 *
 * ⚠️ **The Slots half has no design.** In `1865:2518` everything below the switch is
 * blank — only the Details half was ever drawn. So the tab opens onto a marked note
 * saying exactly that, rather than onto an invented list or a blank pane that reads as
 * a bug. Flagged to the designer; see `.claude/components-in-context.md`.
 *
 * ## The trail
 *
 * Two crumbs — "Devices / Device - codaxy-lab-vsim01". The first is the parent list,
 * greyed and clickable; the second is this record, its "Device -" prefix in the lighter
 * weight, the device's own name in the heavier. The design draws exactly this on both
 * device frames.
 *
 * The trail is rebuilt whenever the address changes, so `items` is a `computable` over
 * `$route.deviceId` rather than a fixed array — the other screens can use fixed arrays
 * because each renders at one address, and this one renders at as many addresses as
 * there are devices. It shows the name straight out of the address even when no such
 * device exists, so the "no device" screen still says which name was asked for.
 *
 * ## The back arrow
 *
 * Drawn by Breadcrumbs, not by the frame, and it appears only because this screen passes
 * `onBack` — the top-level screens pass nothing and get no arrow. The frame has no idea
 * any of this is happening and gained no prop for it.
 *
 * It pushes `~/devices` rather than calling the browser's own back, so it goes to the
 * parent list from anywhere — including a link opened cold in a fresh tab, where there
 * is no history to step back through and the browser's back would leave the app
 * entirely. In the ordinary flow (list → device) the two land in the same place, which
 * is what the ticket asks for; the difference only shows on a shared link.
 */
export const DevicePage = createFunctionalComponent(() => (
    <PureContainer controller={DevicePageController}>
        <Breadcrumbs
            putInto={contentName.breadcrumb}
            items={computable(
                "$route.deviceId",
                (deviceId: string): BreadcrumbItem[] => [
                    { text: "Devices", href: DEVICE_LIST },
                    { title: "Device", text: deviceId },
                ],
            )}
            onBack={() => History.pushState({}, null, DEVICE_LIST)}
        />

        {/*
            The heading block and the switch, in the top card. Both go when the address
            names no device — there is nothing to head — and the frame's region then
            collapses to nothing, hairline and all, so the card looks as it does on
            every screen with no heading.
        */}
        <div putInto={contentName.heading} visible={truthy($device.record)}>
            <PanelHeader
                title={$device.record.name}
                subtitle={$device.record.chassis}
                collapsible
                collapsed={$device.headerCollapsed}
            >
                <div class="flex items-end gap-8 pt-3 pb-1">
                    <Readout label="Location">
                        <div
                            class="py-0.5 text-body-md text-global-text"
                            text={$device.record.location}
                        />
                    </Readout>
                    <Readout label="Management IP">
                        <div
                            class="py-0.5 text-body-md text-global-text"
                            text={$device.record.managementIp}
                        />
                    </Readout>
                    <Readout label="Status">
                        {/* Word and colour both come off the record, and change together. */}
                        <Tag
                            text={$device.record.status.text}
                            mod={$device.record.status.mod}
                        />
                    </Readout>
                </div>
            </PanelHeader>

            <div class="flex items-center pt-2">
                <Tabbar mod="default">
                    <Tab tab={DETAILS_TAB} value={$device.tab} text="Details" />
                    <Tab tab={SLOTS_TAB} value={$device.tab} text="Slots" />
                </Tabbar>
            </div>
        </div>

        <PureContainer putInto={contentName.body}>
            {/*
                Details and Slots. Both sit behind one flag rather than each testing the
                record for itself: with no record there is no tab to be on, and the empty
                grid would otherwise draw a stray nothing under the "no such device" line.
            */}
            <PureContainer visible={truthy($device.record)}>
                {/*
                    Details — nine label/value rows in two columns, each column sized to
                    its own content so the values line up on one straight edge. Plain
                    text, not a table: the node draws no header row, no rules and nothing
                    sortable.
                */}
                <div class="p-3" visible={equal($device.tab, DETAILS_TAB)}>
                    <div class="grid w-fit grid-cols-[auto_auto] gap-x-3 gap-y-1.5 px-2">
                        <Repeater records={$device.fields} recordAlias="$field">
                            <div
                                class="py-0.5 text-body-md text-global-text-subtle"
                                text={{ bind: "$field.label" }}
                            />
                            <div
                                class="py-0.5 text-body-md text-global-text"
                                text={{ bind: "$field.value" }}
                            />
                        </Repeater>
                    </div>
                </div>

                {/* Slots — the design's blank half, said out loud rather than invented. */}
                <PureContainer visible={equal($device.tab, SLOTS_TAB)}>
                    <Note
                        title="Slots"
                        note="This half of the screen has not been designed — the Figma frame is empty below the switch. Nothing is invented here on purpose; the gap is with the designer (#52)."
                    />
                </PureContainer>
            </PureContainer>

            {/*
                No such device. It shares the body spot with the two tabs rather than
                being a fourth piece of its own: a spot holds ONE thing, and a second
                piece tagged with the same name silently replaces the first instead of
                appearing beside it.
            */}
            <PureContainer visible={falsy($device.record)}>
                <Note
                    title="No such device"
                    note={{
                        tpl: "Nothing here is called “{$route.deviceId}”. Use the back arrow to return to the device list.",
                    }}
                />
            </PureContainer>
        </PureContainer>
    </PureContainer>
));
