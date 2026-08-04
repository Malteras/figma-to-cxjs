import { CxFunctionalComponent } from "cx/ui";
import { AccordionShowcase } from "./entries/accordion";
import { AlertShowcase } from "./entries/alert";
import { AvatarShowcase } from "./entries/avatar";
import { BreadcrumbsShowcase } from "./entries/breadcrumbs";
import { ButtonShowcase } from "./entries/button";
import { CheckboxShowcase } from "./entries/checkbox";
import { DateFieldShowcase } from "./entries/datefield";
import { DateTimeFieldShowcase } from "./entries/datetimefield";
import { DropdownShowcase } from "./entries/dropdown";
import { InputShowcase } from "./entries/input";
import { LinkShowcase } from "./entries/link";
import { ListShowcase } from "./entries/list";
import { LookupFieldShowcase } from "./entries/lookupfield";
import { MenuShowcase } from "./entries/menu";
import { MonthFieldShowcase } from "./entries/monthfield";
import { NavShowcase } from "./entries/nav";
import { PaginationShowcase } from "./entries/pagination";
import { RadioShowcase } from "./entries/radio";
import { SectionShowcase } from "./entries/section";
import { SliderShowcase } from "./entries/slider";
import { SwitchShowcase } from "./entries/switch";
import { TabbarShowcase } from "./entries/tabbar";
import { TableShowcase } from "./entries/table";
import { TableRowHeightShowcase } from "./entries/table-row-height";
import { StatusIconShowcase } from "./entries/statusicon";
import { WizardShowcase } from "./entries/wizard";
import { TimelineShowcase } from "./entries/timeline";
import { TagShowcase } from "./entries/tag";
import { ToastShowcase } from "./entries/toast";
import { TooltipShowcase } from "./entries/tooltip";
import { WindowShowcase } from "./entries/window";

/**
 * One entry in the component catalog. A single registry drives both the tree
 * nav (left) and the content area (right), so adding a DS component to the
 * showcase is a one-line append here plus its `entries/<name>.tsx` component.
 */
export interface ShowcaseEntry {
    /** unique id, used as the active-selection key */
    id: string;
    /** label shown in the tree nav */
    label: string;
    /** nav group heading this entry sits under */
    group: string;
    /** the showcase component rendered (visible-gated) when this entry is active */
    component: CxFunctionalComponent;
}

/** A nav group header plus the entries beneath it. */
export interface ShowcaseNavGroup {
    group: string;
    items: ShowcaseEntry[];
}

/**
 * The catalog. Grown one DS component at a time (per the per-component
 * discovery pass) — append an entry as each component lands.
 */
export const showcaseEntries: ShowcaseEntry[] = [
    { id: "button", label: "Button", group: "Components", component: ButtonShowcase },
    { id: "accordion", label: "Accordion", group: "Components", component: AccordionShowcase },
    { id: "checkbox", label: "Checkbox", group: "Components", component: CheckboxShowcase },
    { id: "radio", label: "Radio button", group: "Components", component: RadioShowcase },
    { id: "switch", label: "Switch button", group: "Components", component: SwitchShowcase },
    { id: "input", label: "Input Field", group: "Components", component: InputShowcase },
    { id: "lookupfield", label: "Select Field", group: "Components", component: LookupFieldShowcase },
    { id: "datefield", label: "DateField", group: "Components", component: DateFieldShowcase },
    { id: "monthfield", label: "MonthField", group: "Components", component: MonthFieldShowcase },
    { id: "datetimefield", label: "DateTimeField", group: "Components", component: DateTimeFieldShowcase },
    { id: "slider", label: "Slider", group: "Components", component: SliderShowcase },
    { id: "list", label: "List", group: "Components", component: ListShowcase },
    { id: "menu", label: "Menu Item", group: "Components", component: MenuShowcase },
    { id: "nav", label: "Aside Nav", group: "Components", component: NavShowcase },
    { id: "link", label: "Link", group: "Components", component: LinkShowcase },
    { id: "window", label: "Window", group: "Components", component: WindowShowcase },
    { id: "dropdown", label: "Dropdown", group: "Components", component: DropdownShowcase },
    { id: "section", label: "Section & Card", group: "Components", component: SectionShowcase },
    { id: "pagination", label: "Pagination", group: "Components", component: PaginationShowcase },
    { id: "tabbar", label: "Tabbar", group: "Components", component: TabbarShowcase },
    { id: "tooltip", label: "Tooltip", group: "Components", component: TooltipShowcase },
    { id: "toast", label: "Toast", group: "Components", component: ToastShowcase },
    { id: "breadcrumbs", label: "Breadcrumb", group: "Components", component: BreadcrumbsShowcase },
    { id: "alert", label: "Alert", group: "Components", component: AlertShowcase },
    { id: "tag", label: "Tag", group: "Components", component: TagShowcase },
    { id: "avatar", label: "Avatar", group: "Components", component: AvatarShowcase },
    { id: "statusicon", label: "Status Icon", group: "Components", component: StatusIconShowcase },
    { id: "table", label: "Table", group: "Components", component: TableShowcase },
    { id: "wizard", label: "Wizard", group: "Components", component: WizardShowcase },
    { id: "timeline", label: "Timeline", group: "Components", component: TimelineShowcase },
    // "Proposals" — code-only studies that are NOT DS components yet. They exist to be
    // reviewed against the real DS and taken back INTO Figma, so they sit in their own
    // nav group rather than pretending to be part of the shipped catalog.
    { id: "table-row-height", label: "Table row height", group: "Proposals", component: TableRowHeightShowcase },
];

/**
 * Entries grouped for the tree nav, preserving first-seen group order. Built
 * once at module load from the static registry — not reactive store data.
 */
export const showcaseNavGroups: ShowcaseNavGroup[] = showcaseEntries.reduce(
    (groups, entry) => {
        let group = groups.find((g) => g.group === entry.group);
        if (!group) {
            group = { group: entry.group, items: [] };
            groups.push(group);
        }
        group.items.push(entry);
        return groups;
    },
    [] as ShowcaseNavGroup[],
);
