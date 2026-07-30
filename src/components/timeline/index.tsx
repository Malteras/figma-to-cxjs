import { createFunctionalComponent, Repeater } from "cx/ui";
import { Icon } from "cx/widgets";

import { TimelineProps } from "./model";
import { buildRecords } from "./util";

/**
 * Catalog **Timeline** — the Telco DS "Vertical wizard" activity/event log (row set
 * `3394:7474`, `Mod = Success | Error | Warning | Default`). Kind-3: no cx timeline
 * widget, so it is composed here — a vertical `Repeater` of rows, each a round status
 * badge + a connector line + heading/detail and a right-aligned timestamp.
 *
 * Each row's `mod` (per-row event data — see `model.ts`) picks its glyph (`check` /
 * `close` / `circle` / `clock`) and is added as a state class (`.timelineitem.success`
 * etc. — placed after the `.timelineitem` block) that the SCSS keys the badge + line
 * tint off. The connector line is drawn on
 * every row except the last (`line` resolved in `buildRecords`). Non-interactive
 * (read-only log; the DS specs no hover/focus).
 */
export const Timeline = createFunctionalComponent(({ items, className }: TimelineProps) => (
    <div class="timeline" className={className}>
        <Repeater records={buildRecords(items)} recordAlias="$item" keyField="id">
            <div class={["timelineitem", { bind: "$item.mod" }]}>
                <div class="timelineitem_main">
                    {/* status badge + the connector line to the next row */}
                    <div class="timelineitem_graphic">
                        <div class="timelineitem_badge">
                            <Icon
                                name={{ bind: "$item.icon" }}
                                class="timelineitem_icon"
                            />
                        </div>
                        <div
                            class="timelineitem_line"
                            visible={{ bind: "$item.line" }}
                        />
                    </div>

                    <div class="timelineitem_text">
                        <div
                            class="timelineitem_heading"
                            text={{ bind: "$item.heading" }}
                        />
                        <div
                            class="timelineitem_detail"
                            text={{ bind: "$item.detail" }}
                            visible={{ bind: "$item.hasDetail" }}
                        />
                    </div>
                </div>

                <div
                    class="timelineitem_date"
                    text={{ bind: "$item.date" }}
                    visible={{ bind: "$item.hasDate" }}
                />
            </div>
        </Repeater>
    </div>
));
