/**
 * **The frame's three named holes** — the only places a screen is allowed to put
 * something, and the only channel between a screen and the frame.
 *
 * A hole is a labelled gap in the frame. The frame opens one by name
 * (`ContentPlaceholder name=…`); a screen tags a piece of itself with the same name
 * (`putInto=…`) and CxJS drops that piece into the gap while it walks the tree.
 * Nothing is handed downward: the frame never receives a screen's pieces as props and
 * never learns which screen is showing. The design docs call these holes **sockets**.
 *
 * That is the whole reason for it (#31, #42). A screen has to reach SEVERAL places at
 * once — the area under the top strip, the crumb trail sitting inside that strip, and
 * the heading block sitting inside it below the trail. Passing the body down as children
 * would still leave the other two to be threaded through as props, and that prop list
 * grows every time a screen wants one more thing up there. This way one screen file
 * reaches all of them and the list never grows. #52 proved it: adding the third place
 * cost one entry here and one region in the layout, and no screen that does not use it
 * changed at all.
 *
 * **An unfilled hole renders nothing at all.** No blank row, no held-open height, no
 * per-hole on/off flag to remember. That is not a nicety — the design's Devices frame
 * leaves an empty 42px band where a heading would go, which is an oversight, and this
 * makes it impossible to copy by accident (#31).
 *
 * **The matching is by name, and a name that matches nothing is silent.** Misspell it,
 * or forget to tag a piece at all, and there is no error and no warning — the piece
 * simply never appears. The names live here rather than being typed out at each end so
 * the two ends cannot drift apart on a typo.
 */
export const socket = {
    /**
     * The screen itself — everything below the top strip. Deliberately not CxJS's own
     * default hole name (`body`): that one is what the framework uses for its
     * `outerLayout` wrapping, and sharing it would tangle the two mechanisms.
     */
    body: "page",
    /** The crumb trail, at the left end of the top strip. */
    breadcrumb: "breadcrumb",
    /**
     * The page's heading block — the big title, its fold chevron, the subtitle and the
     * row of labelled readouts under it, plus anything a screen wants attached below
     * them (the device screen puts its Details/Slots switch there).
     *
     * It goes in the top card, UNDER the crumb trail and separated from it by a
     * hairline — the DS "Main Header Slot" (`781:1427`), which the App Layout draws but
     * never fills. That is the only reason this is a third hole rather than the top of
     * the body: dropped into the body it would land below the card's edge, on the wrong
     * surface, and every screen with a heading afterwards would copy the mistake.
     *
     * It is a HOLE and not a `pageHeader` prop on the frame for the reason R3 in
     * `.claude/components-in-context.md` gives: the heading is page content, so the
     * screen owns it. A prop would make the frame own it, and the frame would then have
     * to be told about titles, subtitles, chevrons and readouts one prop at a time.
     */
    heading: "heading",
} as const;
