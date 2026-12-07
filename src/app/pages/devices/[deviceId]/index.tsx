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

const DEVICE_LIST = "~/devices";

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
            // Pushes the list, not browser-back: a link opened cold has no history to go back to.
            onBack={() => History.pushState({}, null, DEVICE_LIST)}
        />

        <PureContainer
            putInto={contentName.heading}
            visible={truthy($device.record)}
        >
            {/* `collapsed` is bound on purpose: left unbound, PanelHeader isolates its store and the pairs read nothing. */}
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
                        <Tag
                            text={$device.record.status.text}
                            mod={$device.record.status.mod}
                        />
                    </LabelValuePair>
                </div>
            </PanelHeader>

            {/* Tabs, not routes: one address per device, arriving shows Details (settled 2026-08-18). */}
            {/* `flex w-fit`: the strip draws inline, which leaves a stray gap under the pill. */}
            <Tabbar className="mt-2 flex w-fit">
                <Tab tab={DETAILS_TAB} value={$device.tab} text="Details" />
                <Tab tab={SLOTS_TAB} value={$device.tab} text="Slots" />
            </Tabbar>
        </PureContainer>

        <PureContainer
            putInto={contentName.body}
            layout={FirstVisibleChildLayout}
        >
            <PureContainer visible={truthy($device.record)}>
                {/* The grid is here, not in each pair, so all nine values line up in one column. */}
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

                {/* Not designed — the frame is blank below the switch. Said, not invented; flagged to the designer. */}
                <Note
                    visible={equal($device.tab, SLOTS_TAB)}
                    title="Slots"
                    note="This half of the screen has not been designed — the Figma frame is empty below the switch. Nothing is invented here on purpose; the gap is with the designer (#52)."
                />
            </PureContainer>

            {/* Not in the design. No `visible` on purpose: FirstVisibleChildLayout shows it only when the tabs are hidden. */}
            <Note
                title="No such device"
                note={{
                    tpl: "Nothing here is called “{$route.deviceId}”. Use the back arrow to return to the device list.",
                }}
            />
        </PureContainer>
    </PureContainer>
));
