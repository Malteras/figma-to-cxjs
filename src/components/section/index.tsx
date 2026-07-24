import { createFunctionalComponent } from "cx/ui";
import { Button, Icon, PrivateStore, Section as CxSection } from "cx/widgets";

import { $local, SectionProps } from "./model";

/**
 * Catalog **Section** — the Telco DS "Section" (node `131:269`). A thin wrapper
 * around the cx `Section` widget (force-fit, decided with the user): the widget
 * supplies the `<section>` shell + DS theming (theme/maps/section.scss); this
 * component composes the DS header and owns the collapse state.
 *
 * Three DS shapes, from the (misnamed) `Collapsed` axis — see `model.ts`:
 *  - **Expanded** (`Collapsed=False`) — header `[icon · title · headerSlot · «]` + an
 *    open body slot. The header is passed via `putInto="header"` as a plain `<div>`
 *    (NOT the `title` string prop, which would force cx's `<h3>` Heading wrap); cx's
 *    `Heading.create` honours the div's own type, so it renders a `<div>` and the
 *    title can be a real heading with the collapse `<button>` as a valid sibling.
 *  - **Rail** (`Collapsed=True`) — a 42px vertical strip with the title rotated −90°
 *    and a `»` expand button, shown when `$local.collapsed`.
 *  - **Secondary** (`Collapsed=Secondary`) — a header-less continuation panel with a
 *    square top, via the `secondary` prop. No header, no collapse.
 *
 * Collapse is internal (§7) AND driven by a reactive **`class` map + CSS**, NOT by
 * `visible`: a `visible` bound to an as-yet-`undefined` store flag falls back to a
 * regular widget's default (`visible: true`), which would render BOTH states — so the
 * header/body/rail are always mounted and CSS shows the right one off
 * `.section.collapsed` (the same class-map pattern the Accordion uses). One
 * `PrivateStore` gives each instance its own `$local.collapsed`; the `«` / `»`
 * buttons are cx `Button` widgets (`mod="hollow"`), so their hover + focus ring come
 * from the Button theme (the DS Section surface itself defines no hover/focus).
 */
export const Section = createFunctionalComponent(
    ({
        title,
        icon,
        headerSlot,
        children,
        collapsible = false,
        secondary = false,
        className,
    }: SectionProps) => {
        // Title group (icon + label) — a FACTORY, not a shared element: the header
        // and the rail each render their own instance (a reused cx config object in
        // two tree positions would alias one instance across both).
        const renderTitle = () => (
            <div class="section_title">
                {icon ? <Icon class="section_icon size-4" name={icon} /> : null}
                <span class="section_titletext" text={title} />
            </div>
        );

        // Secondary continuation panel — header-less, square top corners. A real cx
        // widget MOD (`$cx-section-mods`, §3), not a className override. Not
        // collapsible (it's a body-only panel that stacks under a primary section).
        if (secondary) {
            return (
                <CxSection mod="secondary" className={className} pad={false}>
                    {children}
                </CxSection>
            );
        }

        return (
            <PrivateStore>
                <CxSection
                    class={{ section: true, collapsed: $local.collapsed }}
                    className={className}
                    pad={false}
                >
                    {/* Header (cx's <header> slot) — hidden by CSS when collapsed. */}
                    <div putInto="header" class="section_header">
                        {renderTitle()}
                        <div class="section_headerslot">{headerSlot}</div>
                        {collapsible ? (
                            <Button
                                class="section_collapse"
                                mod="hollow"
                                icon="chevrons-left"
                                onClick={(_e, { store }) =>
                                    store.toggle($local.collapsed)
                                }
                            />
                        ) : null}
                    </div>

                    {/* Expanded body — the open content slot; hidden when collapsed. */}
                    <div class="section_body">{children}</div>

                    {/* Collapsed rail — hidden until collapsed; only built when
                        collapsible. Expand button on top, title rotated at the bottom. */}
                    {collapsible ? (
                        <div class="section_rail">
                            <Button
                                class="section_expand"
                                mod="hollow"
                                icon="chevrons-right"
                                onClick={(_e, { store }) =>
                                    store.toggle($local.collapsed)
                                }
                            />
                            <div class="section_railtitle">{renderTitle()}</div>
                        </div>
                    ) : null}
                </CxSection>
            </PrivateStore>
        );
    },
);
