/**
 * Fixture: alternative pieces of a page, each tagged into the SAME named hole. A hole holds
 * one thing, so the last claim silently replaces the earlier ones — no error, no warning,
 * the piece simply never appears. See CHECKLIST.md item 29.
 */
const contentName = { body: "body", heading: "heading" };

/** The device screen's three bodies and two headings, all claiming two holes between them. */
export const Bad = (
    <div>
        <div putInto={contentName.body}>details</div>
        <div putInto={contentName.body}>slots</div>
        <div putInto={contentName.body}>no such device</div>
        <div putInto="heading">Device</div>
        <div putInto="heading">Device Template</div>
    </div>
);
