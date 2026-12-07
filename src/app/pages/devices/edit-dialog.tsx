import { computable, createFunctionalComponent, LabelsTopLayout } from "cx/ui";
import { Button, Icon, LookupField, TextField, Window } from "cx/widgets";

import { DevicesPageController } from "./controller";
import { $devices } from "./model";
import { locationOptions } from "./util";

export const DeviceEditDialog = createFunctionalComponent(() => (
    <Window
        visible={$devices.edit.open}
        center
        modal
        bodyClass="w-96"
        header={
            <div class="flex items-center gap-2">
                <Icon name="edit" />
                <span class="text-sm font-medium text-global-text">Edit</span>
            </div>
        }
    >
        <div class="flex flex-col gap-4 p-3">
            {/* Nothing lands until Save: the fields edit a draft copy, so Cancel and ✕ discard it. */}
            <LabelsTopLayout columns={1}>
                {/* Read-only on purpose (frame draws it editable): the name is the device page's URL, renaming breaks links. */}
                <TextField
                    label="Device Name"
                    value={$devices.edit.title}
                    readOnly
                />
                <LookupField
                    label="Location"
                    value={$devices.edit.draft.location}
                    options={computable($devices.records, locationOptions)}
                />
                <TextField
                    label="MGM IP"
                    value={$devices.edit.draft.managementIp}
                />
            </LabelsTopLayout>

            <div class="grid grid-cols-2 gap-3">
                <Button text="Cancel" dismiss />
                <Button
                    mod="primary"
                    onClick={(_e, instance) =>
                        instance
                            .getControllerByType(DevicesPageController)
                            .saveEdit()
                    }
                >
                    <Icon name="save" />
                    Save
                </Button>
            </div>
        </div>
    </Window>
));
