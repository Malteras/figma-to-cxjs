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
 * A fourth shape carries a page heading: passing `header` replaces the whole header row
 * (normally with a `PanelHeader`) and `bodyCollapsed` folds the body DOWNWARDS while that
 * heading stays — a second collapse metaphor beside the DS's sideways rail, and the house
 * default for "a page panel that folds shut". It is a product-side pattern, not a DS
 * reading (no DS node nests the two components); provenance is recorded in `model.ts`.
 *
 * Collapse is internal (§7) AND driven by a reactive **`class` map + CSS**, NOT by
 * `visible`: a `visible` bound to an as-yet-`undefined` store flag falls back to a
 * regular widget's default (`visible: true`), which would render BOTH states — so the
 * header/body/rail are always mounted and CSS shows the right one off
 * `.section.collapsed` (the same class-map pattern the Accordion uses). One
 * `PrivateStore` gives each instance its own `$local.collapsed`; the `«` / `»`
 * buttons are cx `Button` widgets (`mod="hollow"`), so their hover + focus ring come
 * from the Button theme (the DS Section surface itself defines no hover/focus).
 *
 * ⚠️ The `PrivateStore` is created **only when `collapsible`**, and that is load-bearing,
 * not an optimisation. `PrivateStore` (cx `Restate`) builds a fully ISOLATED store —
 * only keys passed through its `data` prop are projected down from the parent, and this
 * component passes none. So anything mounted inside one is cut off from the surrounding
 * model: a child binding `$page.selectedId` would silently read and write a private copy
 * and the binding would appear dead. Since a plain section has no collapse flag to keep,
 * it renders WITHOUT a sub-store, which is what lets consumers put store-bound content
 * (a bound Pagination, a live Tabbar, a Toast trigger) in the body slot at all. The same
 * hazard is why the catalog's own `NavGroup`s are the controlled variant — see
 * `showcase/index.tsx`.
 */
export const Section = createFunctionalComponent(
    ({
        title,
        icon,
        headerSlot,
        children,
        collapsible = false,
        secondary = false,
        header,
        bodyCollapsed,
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

        // Composed header (NOT a DS reading — see model.ts) and/or a vertical body fold.
        // `foldable` is a BUILD-TIME check of whether the binding was passed, not a read
        // of the flag — an accessor chain is a proxy and always truthy. It gates the CSS
        // that clips + animates the body, so a section that never folds keeps its body
        // unclipped exactly as before.
        //
        // Takes the plain (railless) branch and no PrivateStore: `bodyCollapsed` belongs
        // to the caller, who shares it with the header's chevron.
        const foldable = bodyCollapsed != null;
        if (header || foldable) {
            return (
                <CxSection
                    class={{
                        section: true,
                        foldable,
                        bodyfolded: bodyCollapsed,
                    }}
                    className={className}
                    pad={false}
                >
                    <div putInto="header" class="section_header">
                        {header ?? [
                            renderTitle(),
                            <div class="section_headerslot">{headerSlot}</div>,
                        ]}
                    </div>
                    <div class="section_body">{children}</div>
                </CxSection>
            );
        }

        // Plain (non-collapsible) section — NO PrivateStore, so store-bound content in
        // the body keeps talking to the surrounding model (see the note above). There is
        // no collapse flag to hold, so the root class is static and the rail is not built.
        if (!collapsible) {
            return (
                <CxSection class="section" className={className} pad={false}>
                    <div putInto="header" class="section_header">
                        {renderTitle()}
                        <div class="section_headerslot">{headerSlot}</div>
                    </div>
                    <div class="section_body">{children}</div>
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
                        <Button
                            class="section_collapse"
                            mod="hollow"
                            icon="chevrons-left"
                            onClick={(_e, { store }) =>
                                store.toggle($local.collapsed)
                            }
                        />
                    </div>

                    {/* Expanded body — the open content slot; hidden when collapsed. */}
                    <div class="section_body">{children}</div>

                    {/* Collapsed rail — hidden until collapsed. Expand button on top,
                        title rotated at the bottom. */}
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
                </CxSection>
            </PrivateStore>
        );
    },
);
