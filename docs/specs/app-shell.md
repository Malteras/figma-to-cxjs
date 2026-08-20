# App shell: the product frame, routing, and the page socket

Spec for [#31](https://github.com/Malteras/figma-to-cxjs/issues/31). Blocks all seven
page tickets (#32–#38).

## Problem Statement

The repo is a component catalog. Every component has been proven on its own, in
isolation, picked from a list on the left. Nothing has ever been proven *in a page*.

The next phase is the seven real screens from the Telco design system — Dashboard,
Devices, Resource modeling, Executions, Service Inventory, Service Orders. Every one of
those screens is drawn sitting inside the same frame: a sidebar on the left carrying the
product navigation, and a strip across the top with the page's name, a notifications
bell and a search button. None of them can be built until that frame exists and
something decides which page is showing.

Today nothing decides that. The catalog picks what to show by writing to a store, and
the address bar plays no part. That is fine for a gallery and wrong for an application:
a device's own screen is drawn with a back arrow on it, which only means anything if
there is somewhere to go back *to*.

## Solution

Stand up a second surface — the product app — sharing the catalog's components but
addressed properly.

The frame stays dumb: it owns the sidebar and the top strip and nothing else. Beneath
the top strip it exposes an empty socket. Whichever page the address names fills that
socket with whatever it likes, including its own heading block. A page that puts nothing
there leaves no gap.

Addresses are real: `/devices` is the device list, `/devices/codaxy-lab-vsim01` is one
device. Browser back works, a link can be shared, a refresh keeps you where you were.
The component catalog moves wholesale to `/catalog` and is otherwise untouched.

## User Stories

1. As someone using the app, I want the sidebar and top strip to stay put as I move
   between screens, so that the application feels like one place rather than seven.
2. As someone using the app, I want the sidebar to show me which screen I am on, so
   that I do not lose my bearings.
3. As someone using the app, I want a screen I reached from a list to still highlight
   that list in the sidebar, so that I understand where I am in the hierarchy.
4. As someone using the app, I want the top strip to name the screen I am on, so that I
   can confirm at a glance where I landed.
5. As someone using the app, I want a screen I drilled into to offer a back arrow, so
   that I can return to the list I came from without hunting.
6. As someone using the app, I want the browser's own back button to do the same thing,
   so that I do not have to learn a second set of navigation rules.
7. As someone using the app, I want to be able to send a colleague a link to one
   specific device, so that we can talk about the same thing.
8. As someone using the app, I want a refresh to leave me on the screen I was on, so
   that I do not lose my place.
9. As someone using the app, I want to collapse the sidebar to give the screen more
   room, so that I can see wide tables in full.
10. As someone using the app, I want the collapsed sidebar to still be reachable as a
    floating panel, so that collapsing does not cost me navigation.
11. As someone using the app, I want the notifications bell to open my notifications
    wherever I am, so that I am not required to go somewhere special to see them.
12. As someone using the app, I want the search button to open search from any screen,
    so that I can jump straight to a thing I already know the name of.
13. As someone using the app, I want an address that does not match any screen to land
    me somewhere sensible rather than on a blank page, so that a stale link is not a
    dead end.
14. As someone using the app, I want a navigation entry with nothing behind it yet to
    tell me so plainly, so that I do not think the app is broken.
15. As a developer adding a new screen, I want to add it without editing the frame, so
    that the frame stays stable as the app grows.
16. As a developer adding a new screen, I want to fill both the page body and the
    breadcrumb from the same file, so that a screen's identity lives in one place.
17. As a developer adding a new screen, I want a screen that has no heading block to
    simply not have one, so that I am not fighting reserved space.
18. As a developer, I want the component catalog to keep working exactly as it does
    today, so that this phase does not cost me the tool I review components with.
19. As a QA reviewer, I want to open the running app beside the design and compare like
    for like, so that any difference I see is a real defect.
20. As a QA reviewer, I want the screens I am reviewing to be individually addressable,
    so that I can point at the exact one I mean.

## Implementation Decisions

### The frame already exists — this ticket adapts it, it does not build it

The application layout component is already built and merged: sidebar with brand
corner, navigation region and footer region; top strip with a collapse toggle and an
open region; and all three navigation states from the design, including the collapsed
sidebar floating back out as an overlay panel. The work here is to route to it, give it
a socket, and fill it with the real product navigation instead of the catalog's.

### The frame exposes named sockets; pages fill them

The frame declares named content placeholders. A page registers content into a socket
by name. The frame does not receive the page's pieces as props and does not thread them
downward.

This matters because a page needs to reach **two** regions at once — the body beneath
the top strip, and the breadcrumb trail inside the top strip. Passing the body as
children would still leave the trail to be threaded as a prop through whoever renders
the frame, and that prop list grows every time a page wants one more thing up there.
With named sockets, one page file fills both and the frame never learns about pages.

Consequence: a socket nobody fills renders nothing at all. There is no reserved height
and no per-slot visibility flag, which is what makes decision R3 below work.

### The page heading block is page content, not frame furniture

The large heading seen on a device's screen — name, fold chevron, subtitle, and the row
of label-and-value pairs beneath — goes in the socket, supplied by that page. The frame
reserves no space for it.

The Devices list frame in the design shows this region present but empty, leaving a
42px band of nothing. That is treated as an oversight and not reproduced; with sockets
it cannot be reproduced by accident, because a page that fills nothing produces nothing.

### Addresses are real paths, driven by CxJS's own routing

Routing uses CxJS's route matching against patterns with named parameters, driven by
its history handling, which is built on the browser's address bar. Links resolve against
a configured base.

Explicitly **not** a hash router. CxJS's history handling does expose a hash binding,
but it binds the jump-to-anchor fragment alongside the path — it is not a routing mode.
Routing on a hash would mean hand-writing the wiring and giving up what the framework's
link and history handling provide. The catalog's existing `#`-prefixed links are store
state mirrored into the address bar, not routing, and are not precedent.

Address shapes:

| Address | Screen |
|---|---|
| `/` | redirects to the dashboard |
| `/dashboard` | Dashboard |
| `/devices` | device list |
| `/devices/:deviceId` | one device, Details tab |
| `/devices/:deviceId/slots` | one device, Slots tab |
| `/resource-modeling/device-templates` | device templates list |
| `/resource-modeling/vpn-ids` | empty state — no design exists |
| `/executions` | workflow executions |
| `/service-inventory` | service inventory |
| `/service-orders` | service orders |
| `/catalog` and anything beneath | the existing component catalog, unchanged |
| anything else | redirects to the dashboard |

Deployment note: real paths require the host to serve the application for unrecognised
paths. Vite's development server already does this. Any other hosting needs one line of
configuration, or a deep link will fail on refresh.

### The catalog moves to `/catalog` and is otherwise untouched

The whole catalog sits behind one route that matches anything beneath it. Its internals
do not change: it keeps selecting entries through the store, and its links keep behaving
as they do today. It is not converted to routes — that is a refactor of working code
nobody asked for.

The app is the front door because pages are the deliverable from here on. The cost is
that existing catalog links break, which is accepted.

### The sidebar navigation is product navigation, not the catalog's

The catalog builds its sidebar from its own registry of components. The app's sidebar is
the fixed product tree from the design: three section headings, seven destinations, one
of them a collapsible group.

- Real Time Inventory — Dashboard, Devices, Resource modeling ▸ (Device, VPN IDs)
- Workflows — Executions
- Service Management — Service Inventory, Service Orders

Highlighting follows the address, not a click. A screen reached *from* a list keeps that
list highlighted — a device's own screen highlights Devices. A group whose child is
active shows both the group and the child highlighted, as the design draws it.

One naming trap: the sidebar row reads "Device" while the screen it opens calls itself
"Device Templates". The sidebar label and the page title are separate strings and must
not be derived from one another.

### The breadcrumb trail comes from the address

Three shapes appear across the drilled screens, and all three are expressible from the
address plus the record being viewed:

- **One crumb** — a top-level screen, e.g. "Devices".
- **One crumb with a section prefix** — the section name in light text and the page name
  in bold, e.g. "Resource modeling - Device Templates".
- **Two crumbs plus a back arrow** — the parent list greyed and clickable, then the
  record, e.g. "Devices / Device - codaxy-lab-vsim01".

The back arrow is **not** part of the frame. The breadcrumb component carries its own
floating button, switched off on top-level screens and on for screens arrived at from
elsewhere. The frame gains no back-arrow prop.

### The three global pieces in the top strip

The bell and the search button already exist as catalog components and are placed in
the frame's top strip, bell first, search outermost, matching the design's ordering. The
panels they open — a notifications dropdown and a search overlay — are built as part of
this ticket, since every screen shares them.

The notifications dropdown's contents in the design are four identical placeholder rows
("Menu Label" over "Manu Description"). Built as drawn, with the absence of real content
flagged to the designer rather than invented.

### Missing assets

Neither the product wordmark nor the sidebar's glyphs exist in the repo. The glyphs must
be sourced from the design system's icon page rather than substituted from what is
already registered — the project rule is that a glyph is only registered if it is a real
design-system icon.

### Unresolvable navigation entry

VPN IDs has a sidebar row and no design anywhere. It routes to a plain empty state
saying so. The row stays in the sidebar so the navigation still matches the design
rather than quietly losing an entry.

## Rejected Alternatives

- **Routing on a hash** — rejected once the framework's routing was actually read.
  Its history handling is built on the browser's address bar; the hash binding is for
  anchors. Choosing a hash would mean hand-writing the wiring and losing what the
  framework gives for free. Reconsider only if a static host makes real paths impossible.
- **No router at all, selection in the store like the catalog** — rejected. It cannot
  express a device's own screen as a destination, so the back arrow the design draws
  would be decorative, browser back would leave the app, and a refresh would dump the
  user back on the list.
- **Addresses that name only the sidebar destination, with detail held in the store** —
  rejected for the same reasons in weaker form: no shareable link to one device and no
  survival across a refresh.
- **Catalog at the front door, app behind a prefix** — rejected. Every page address
  would carry a segment that means nothing to a reader, and the app is the deliverable.
- **Converting the catalog to real routes as well** — rejected as an unrequested
  refactor of working code at the start of a large phase. Worth revisiting if QA
  starts wanting linkable catalog entries.
- **Passing the page heading to the frame as a prop** — rejected in favour of sockets;
  the prop list grows per page and the frame ends up knowing about pages.
- **Always rendering the heading region at fixed height** — rejected: it would add a
  gap to the screens that correctly have none, making the mismatch worse.
- **Reproducing the empty 42px band on the device list** — rejected as copying an
  oversight; the socket approach makes it a non-issue.
- **Adding a test runner and backfilling coverage** — rejected as a project of its own
  that would stall this phase before it starts.

## Testing Decisions

**This repo has no test runner, no test files and no test command.** The only commands
are development server, build and preview. Everything to date has been verified by
building and by the user reviewing the running app. That practice continues here; this
section records it honestly rather than proposing a plan nobody follows.

What that means in practice:

- **Verification is a clean build plus a review session.** A build with no new type
  errors is necessary but not sufficient; the reviewer opens the app beside the design.
- **Routing is kept boringly simple so it can be read instead of tested.** The mapping
  from address to screen is a single flat table in one place. If it ever stops being
  readable at a glance, that is the signal to revisit the decision, not to add cleverness.
- **The natural seam, should a runner ever arrive, is that route table** — address in,
  screen and breadcrumb out. It is the only genuinely logic-shaped part of this ticket;
  everything else is visual and would not benefit from a unit test.
- **The known blind spot** is that a broken route is only caught by someone clicking it.
  Acceptable at seven screens. Revisit well before thirty.

Review findings that turn out to be component-level defects rather than page-level ones
are logged in the components-in-context notes and additionally raised as their own
issues, per the process agreed for this phase.

## Open Questions

1. **The product wordmark.** Does it come out of the design file as an image asset, or
   is it set as text? Affects whether the brand corner needs an asset pipeline.
2. **Hosting.** Real paths need unrecognised addresses served back to the application.
   Fine in development; unknown wherever this eventually gets hosted. Flagged rather
   than assumed.
3. **Notification contents.** The design shows four placeholder rows and no real
   notification design. Built as drawn; the designer needs to say what a real one is.
4. **The device screen's tab behaviour.** Details and Slots are given their own
   addresses here. Worth confirming against the clickable prototype that the tabs are
   tabs on one screen rather than two separate destinations.

## Out of Scope

- **Any of the seven screens' own content.** This ticket delivers the frame, the
  addresses, the sidebar and the shared overlays. Every screen behind it is its own
  ticket.
- **Charts and the workflow diagram.** Both are their own specs, and the screens that
  need them ship with marked placeholders.
- **Converting the catalog to routes**, and any change to the catalog's internals.
- **A test runner** and any test infrastructure.
- **Real data of any kind.** Screens use mock data copied from the design; there is no
  backend and none is planned here.
- **The VPN IDs screen itself**, which has no design and is blocked on the designer.

## Further Notes

Three findings from drilling the design belong to components rather than to this ticket,
and are recorded in the components-in-context notes so the page tickets inherit them:

- The back arrow belongs to the breadcrumb component, not to the frame.
- A list screen's search / filter / refresh bar belongs to the table component, not to
  the page or the frame. Devices uses search and filter with an empty middle; Device
  Templates switches both off and puts its two buttons in the middle instead.
- A page heading block is page content, which is the reason the frame uses a socket.

There is a live clickable prototype of all these screens, and it is the right place to
settle "what does clicking this actually do" before asking anyone. It does not replace
inspecting the design system's own component nodes, which remain the source of truth for
what a component is.
