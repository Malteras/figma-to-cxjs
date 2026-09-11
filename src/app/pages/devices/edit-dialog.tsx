import { computable, createFunctionalComponent, LabelsTopLayout } from "cx/ui";
import { Button, Icon, LookupField, TextField, Window } from "cx/widgets";

import { DevicesPageController } from "./controller";
import { $devices } from "./model";
import { locationOptions } from "./util";

/**
 * **Edit device** — the dialog the pencil on a row opens.
 *
 * A separate file from the list, because it is a separate thing on screen: it floats over
 * everything, it is only ever open for one row, and keeping it next to the table's markup
 * made the table's markup hard to read. It is still the same screen — it reads and writes
 * the same branch of the store and calls the same controller.
 *
 * ## The name is shown and cannot be changed
 *
 * The frame draws the device name in an ordinary editable box. It ships read-only, and
 * that is a deliberate departure: the name is also the address of the device's own page,
 * so renaming a device would break every bookmark and link pointing at it, and nothing
 * anywhere in the design acknowledges that. Settled with the user and flagged to the
 * designer (#33); until it is settled, showing the name without offering to change it is
 * the safe half of the choice.
 *
 * ## Nothing lands until Save
 *
 * The two editable fields bind to a copy of the record, not to the record. That is what
 * makes Cancel and the ✕ able to discard: they close, and the copy goes with them. Save
 * writes the copy through to the records and re-reads the list.
 */
export const DeviceEditDialog = createFunctionalComponent(() => (
    <Window
        visible={$devices.edit.open}
        center
        modal
        // The frame's own width — 384px, the DS Window at its narrow size.
        bodyClass="w-96"
        // The header is the pencil glyph and the word "Edit", which a plain title
        // string cannot carry. The ✕ beside it is the Window's own.
        header={
            <div class="flex items-center gap-2">
                <Icon name="edit" />
                <span class="text-sm font-medium text-global-text">Edit</span>
            </div>
        }
    >
        <div class="flex flex-col gap-4 p-3">
            <LabelsTopLayout columns={1}>
                {/*
                    Shown, not editable. `readOnly` rather than `disabled`: a disabled
                    box reads as "not available right now", and this one is never going
                    to become available — see the note above.
                */}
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
                <Button
                    text="Cancel"
                    onClick={(_e, instance) =>
                        instance
                            .getControllerByType(DevicesPageController)
                            .closeEdit()
                    }
                />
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
