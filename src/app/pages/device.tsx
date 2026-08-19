import { createModel } from "cx/data";
import {
    ChildNode,
    Controller,
    computable,
    createFunctionalComponent,
    equal,
    falsy,
    History,
    PureContainer,
    truthy,
} from "cx/ui";
import { Repeater, Tab } from "cx/widgets";

import { Breadcrumbs } from "../../components/breadcrumbs";
import { BreadcrumbItem } from "../../components/breadcrumbs/model";
import { PanelHeader } from "../../components/panel-header";
import { Tabbar } from "../../components/tabbar";
import { Tag } from "../../components/tag";
import { Device, findDevice } from "../data/devices";
import { socket } from "../sockets";
import { Note } from "./note";

/** The device list this screen was drilled into from — the back arrow's and the parent crumb's one target. */
const DEVICE_LIST = "~/devices";

/** The two tabs, by the value each writes into {@link DevicePageModel.$device.tab}. */
const DETAILS_TAB = "details";
const SLOTS_TAB = "slots";

/** How the Details tab draws a value the record does not have. */
const NO_VALUE = "-";

/** One row of the Details tab — a grey label on the left, its value on the right. */
interface DeviceField {
    label: string;
    value: string;
}

/**
 * This screen's own state, in its own branch of the store.
 *
 * A separate root branch rather than a key under `$page`: `$page` already belongs to
 * the component catalog (`showcase/model.ts`), the two surfaces share one store, and
 * two models writing one branch is how keys start colliding. It is not under `$app`
 * either — `$app` is the frame's state (the sidebar, the bell, the search panel), and
 * this is one screen's.
 */
interface DevicePageModel {
    $device: {
        /** the record the address names, or `null` when the name matches nothing */
        record: Device | null;
        /** which half is showing — {@link DETAILS_TAB} or {@link SLOTS_TAB} */
        tab: string;
        /** the heading block's fold flag, written by its chevron */
        headerCollapsed: boolean;
        /** the Details rows, in the node's order, values already defaulted to "-" */
        fields: DeviceField[];
    };
}

const { $device } = createModel<DevicePageModel>();

/**
 * The nine Details rows in the order the node lists them (`1865:2412`), with every
 * empty value turned into the dash the design draws.
 *
 * The labels live here, once, rather than being written out beside each binding in the
 * markup — that keeps the order, the wording and the missing-value rule in one place a
 * person can check against the node in a single glance.
 *
 * They live on the SCREEN rather than beside the records, even though the list reads
 * like it belongs with them. The wording and the order are drawn in the Figma frame, so
 * they are how this screen chooses to present a device, not part of what a device is —
 * and the records file goes out of its way to keep presentation out (it stores an empty
 * value, not the dash). The cost is real and worth knowing: a tenth field means editing
 * the record type, the records, and this list. If a second screen ever wants the same
 * nine labels, that is the moment to move them, not before.
 */
function deviceFields(record: Device | null): DeviceField[] {
    if (!record) return [];

    const { details } = record;
    return [
        { label: "Vendor", value: details.vendor },
        { label: "Model", value: details.model },
        { label: "OS version", value: details.osVersion },
        { label: "Serial Number", value: details.serialNumber },
        { label: "Start operating date", value: details.startOperatingDate },
        { label: "End operating date", value: details.endOperatingDate },
        { label: "Administrative State", value: details.administrativeState },
        { label: "Operational State", value: details.operationalState },
        { label: "Usage State", value: details.usageState },
    ].map((field) => ({ ...field, value: field.value || NO_VALUE }));
}

/**
 * Keeps the screen in step with the address.
 *
 * The lookup and the row list are `addComputable`s, so they are derived and re-derived
 * on their own — nothing has to remember to refresh them. The tab is an
 * `addTrigger` instead, because it is not derived from anything: it is a fact about
 * ARRIVING, and the trigger is what makes "arriving always shows Details" true for the
 * second device as well as the first.
 *
 * That distinction is the easy thing to get wrong here. This screen is not rebuilt when
 * you go from one device to the next — the address still matches the same route, so the
 * same instance simply re-reads a different id. A tab left on Slots would therefore
 * follow you onto a device you have only just opened. Watching the id and writing
 * Details back on every change is what stops it.
 */
class DevicePageController extends Controller {
    onInit() {
        // `$route.deviceId` is a plain string path on purpose: `Route` puts it there
        // while it matches and takes it away again, so it is not part of any model and
        // has no typed accessor. This is the sanctioned form for a runtime-only value.
        this.addComputable($device.record, ["$route.deviceId"], findDevice);
        this.addComputable($device.fields, [$device.record], deviceFields);

        this.addTrigger(
            "resetTabOnArrival",
            ["$route.deviceId"],
            () => {
                this.store.set($device.tab, DETAILS_TAB);
            },
            true,
        );
    }
}

interface ReadoutProps {
    /** the small grey word above the value */
    label: string;
    /** the value itself — plain text on two of these, a `Tag` on Status */
    children?: ChildNode | ChildNode[];
}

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
 * The screen fills all three of the frame's named holes (`../sockets.ts`): the crumb
 * trail at the left of the top strip, the heading block inside that same card below the
 * trail, and the field list under the whole card. Nothing is handed down to the frame —
 * each piece carries the name of the hole it belongs in.
 *
 * ## The heading block is inside the card, not above the body
 *
 * The title, its chevron, the chassis line and the three readouts sit in the top card
 * together with the crumb trail, and so does the Details/Slots switch. That is what the
 * third hole is for (#52). Putting them in the body hole instead would have dropped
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
 * (`../data/devices.ts`) that the device list (#33) reads too. The address carries the
 * device's name; the controller above looks it up.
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
            putInto={socket.breadcrumb}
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
        <div putInto={socket.heading} visible={truthy($device.record)}>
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

        <PureContainer putInto={socket.body}>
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
                No such device. It shares the body hole with the two tabs rather than
                being a fourth piece of its own: a hole holds ONE thing, and a second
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
