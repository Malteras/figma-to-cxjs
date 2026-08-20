import {
    computable,
    createFunctionalComponent,
    equal,
    FirstVisibleChildLayout,
    History,
    PureContainer,
    truthy,
} from "cx/ui";
import { Repeater, Tab } from "cx/widgets";

import { Breadcrumbs } from "../../../../components/breadcrumbs";
import { BreadcrumbItem } from "../../../../components/breadcrumbs/model";
import { LabelValuePair } from "../../../../components/label-value-pair";
import { Note } from "../../../../components/note";
import { PanelHeader } from "../../../../components/panel-header";
import { Tabbar } from "../../../../components/tabbar";
import { Tag } from "../../../../components/tag";
import { contentName } from "../../../content-names";
import { DETAILS_TAB, DevicePageController, SLOTS_TAB } from "./controller";
import { $device } from "./model";

/** The device list this screen was drilled into from — the back arrow's and the parent crumb's one target. */
const DEVICE_LIST = "~/devices";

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
 * The screen fills all three of the frame's named spots (`../../../content-names.ts`):
 * the crumb trail at the left of the top strip, the heading block inside that same card
 * below the trail, and the field list under the whole card. Nothing is handed down to the
 * frame — each piece carries the name of the spot it belongs in.
 *
 * ## The heading block is inside the card, not above the body
 *
 * The title, its chevron, the chassis line and the three label-and-value pairs sit in the
 * top card with the crumb trail, and so does the Details/Slots switch. That is what the
 * third spot is for (#52). Putting them in the body spot instead would have dropped
 * them onto the pane below the card's edge — the wrong surface, one step down the
 * stack of backgrounds — and every later screen with a heading would have copied it.
 *
 * The heading's chevron is handed a flag from this screen's own store rather than left
 * to keep one privately. A `PanelHeader` left to itself builds an isolated sub-store,
 * and everything inside it — here, the three label-and-value pairs reading the device —
 * would be cut off from this model and read back nothing.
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
 * heading, the pairs, sidebar highlight — is identical in both. The user settled the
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
        <PureContainer
            putInto={contentName.heading}
            visible={truthy($device.record)}
        >
            <PanelHeader
                title={$device.record.name}
                subtitle={$device.record.chassis}
                collapsible
                collapsed={$device.headerCollapsed}
            >
                <div class="flex items-end gap-8 pt-3 pb-1">
                    <LabelValuePair label="Location">
                        <div text={$device.record.location} />
                    </LabelValuePair>
                    <LabelValuePair label="Management IP">
                        <div text={$device.record.managementIp} />
                    </LabelValuePair>
                    <LabelValuePair label="Status">
                        {/* Word and colour both come off the record, and change together. */}
                        <Tag
                            text={$device.record.status.text}
                            mod={$device.record.status.mod}
                        />
                    </LabelValuePair>
                </div>
            </PanelHeader>

            {/*
                The strip is shrink-to-fit on its own line under the heading. It draws
                itself as an inline row, which would put it on a text line and leave a
                stray gap under the pill, so the class here makes it a block that is
                still only as wide as its tabs.
            */}
            <Tabbar className="mt-2 flex w-fit">
                <Tab tab={DETAILS_TAB} value={$device.tab} text="Details" />
                <Tab tab={SLOTS_TAB} value={$device.tab} text="Slots" />
            </Tabbar>
        </PureContainer>

        <PureContainer
            putInto={contentName.body}
            layout={FirstVisibleChildLayout}
        >
            {/*
                Details and Slots. Both sit behind one flag rather than each testing the
                record for itself: with no record there is no tab to be on, and the empty
                grid would otherwise draw a stray nothing under the "no such device" line.
            */}
            <PureContainer visible={truthy($device.record)}>
                {/*
                    Details — the same label-and-value pair as the heading above, turned
                    on its side. Plain text, not a table: the node draws no header row, no
                    rules and nothing sortable.

                    The grid lives here rather than inside the pair, and that is what makes
                    all nine values start at the same x — nothing can line up siblings
                    except a container they share. Each pair spans both columns and borrows
                    them, dropping its label in the first and its value in the second.
                */}
                <div
                    class="grid w-fit grid-cols-[auto_auto] gap-x-3 gap-y-1.5 px-5 py-3"
                    visible={equal($device.tab, DETAILS_TAB)}
                >
                    <Repeater records={$device.fields} recordAlias="$field">
                        <LabelValuePair
                            direction="horizontal"
                            label={{ bind: "$field.label" }}
                        >
                            <div text={{ bind: "$field.value" }} />
                        </LabelValuePair>
                    </Repeater>
                </div>

                {/* Slots — the design's blank half, said out loud rather than invented. */}
                <Note
                    visible={equal($device.tab, SLOTS_TAB)}
                    title="Slots"
                    note="This half of the screen has not been designed — the Figma frame is empty below the switch. Nothing is invented here on purpose; the gap is with the designer (#52)."
                />
            </PureContainer>

            {/*
                No such device. It shares the body spot with the two tabs rather than
                being a fourth piece of its own: a spot holds ONE thing, and a second
                piece tagged with the same name silently replaces the first instead of
                appearing beside it.

                It carries no condition at all — the spot shows the FIRST of its two
                pieces that wants to be seen, so this one is simply what is left when
                there is no device. The record is tested once, above.
            */}
            <Note
                title="No such device"
                note={{
                    tpl: "Nothing here is called “{$route.deviceId}”. Use the back arrow to return to the device list.",
                }}
            />
        </PureContainer>
    </PureContainer>
));
