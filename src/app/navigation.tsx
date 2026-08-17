import { createFunctionalComponent, expr } from "cx/ui";

import { Nav, NavGroup, NavItem, NavTitle } from "../components/nav";
import { $m } from "./model";

/**
 * The address every Resource modeling row lives under. Both children start with it, and
 * it is what lights the group header when one of them is the current screen.
 */
const resourceModelingBase = "~/resource-modeling";

/**
 * **The product navigation.** The fixed tree from the design — three section headings,
 * seven destinations, one of them a collapsible group — read top to bottom exactly as
 * the sidebar draws it.
 *
 * Nothing here is generated. The catalog builds its sidebar from its registry of
 * components, because that list grows every time a component is added; this tree is a
 * finished piece of product design and is written out, so the file and the design can be
 * read side by side.
 *
 * ## Where the highlight comes from
 *
 * The address, always — never a click. Each row is a `Link` that compares its own `href`
 * against the current address, so the lit row survives a refresh, a pasted link and the
 * back button without anything having to remember what was clicked.
 *
 * Two rows compare more loosely than the rest, using `subroute` — the address may
 * continue past the row's own with a `/` and the row still counts as current:
 *
 * - **Devices** stays lit on one device's own screen (`~/devices/codaxy-lab-vsim01`),
 *   which is what the DS draws on the device detail frame (`781:2506`) — the list you
 *   came from keeps its highlight while you are inside it.
 * - **Executions** the same, for a single execution's screen.
 *
 * The rest compare exactly, so a longer address never lights an unrelated row.
 *
 * The group header is not a link and cannot work this out for itself, so it is handed
 * `active` computed from the same address. That is why a Resource modeling child lights
 * BOTH rows: the child matches its own `href`, and the header matches the shared start
 * of both children's addresses.
 *
 * ## The Device Templates label — a deliberate departure from the design
 *
 * The design draws this row as **"Device"** while the screen it opens calls itself
 * **"Device Templates"**. #43 copied that faithfully and #31 wrote it up as a naming
 * trap to be preserved. It reads as a missing word, and the user has since called it an
 * error in the design file, so the row says **"Device Templates"** here: the row, the
 * screen's own title and the address (`device-templates`) now all say the same thing.
 *
 * **This is the one place the app knowingly disagrees with the design**, so it needs to
 * go back to the designer rather than sit here as a silent fix. Until they change the
 * design file, anyone diffing this sidebar against Figma will find this row and must not
 * "correct" it back.
 *
 * What has NOT changed is that these are still three separate strings in three separate
 * places — this label, the screen's title (`pages/device-templates.tsx`) and the address.
 * They happen to agree; none is generated from another. Deriving the label from the
 * address would look tidy and would rename this row the next time the address moved.
 *
 * ## Glyphs
 *
 * Straight off the DS Icons page, registered in `src/icons/` (#41). Dashboard and
 * Devices each get their own; the remaining four rows all share the compass, which is
 * what the design draws and is flagged to the designer rather than varied here. Rows
 * inside the group carry no glyph at all — the DS hides the icon on a nested row.
 */
export const ProductNav = createFunctionalComponent(() => (
    <Nav>
        <NavTitle text="Real Time Inventory" />

        <NavItem
            text="Dashboard"
            icon="package"
            href="~/dashboard"
            url={$m.url}
        />

        <NavItem
            text="Devices"
            icon="table"
            href="~/devices"
            url={$m.url}
            match="subroute"
        />

        <NavGroup
            text="Resource modeling"
            icon="compass"
            expanded={$m.$app.navGroups.resourceModeling}
            active={expr(
                $m.url,
                (url) =>
                    url === resourceModelingBase ||
                    url?.indexOf(`${resourceModelingBase}/`) === 0,
            )}
        >
            {/* The design says "Device" here — see the note above on why this does not. */}
            <NavItem
                text="Device Templates"
                href={`${resourceModelingBase}/device-templates`}
                url={$m.url}
            />

            <NavItem
                text="VPN IDs"
                href={`${resourceModelingBase}/vpn-ids`}
                url={$m.url}
            />
        </NavGroup>

        <NavTitle text="Workflows" />

        <NavItem
            text="Executions"
            icon="compass"
            href="~/executions"
            url={$m.url}
            match="subroute"
        />

        <NavTitle text="Service Management" />

        <NavItem
            text="Service Inventory"
            icon="compass"
            href="~/service-inventory"
            url={$m.url}
        />

        <NavItem
            text="Service Orders"
            icon="compass"
            href="~/service-orders"
            url={$m.url}
        />
    </Nav>
));
