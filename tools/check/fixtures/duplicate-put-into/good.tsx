import { PureContainer } from "cx/widgets";

const contentName = { body: "body", heading: "heading" };

/**
 * Fixture: the same page, with ONE piece tagged per hole and the choosing done inside it.
 * `PureContainer` renders no element of its own, so the three alternative bodies sit under a
 * single claim on the body hole. Each name is claimed once, so the rule must stay quiet.
 */
export const Good = (
    <div>
        <div putInto={contentName.heading}>Device</div>
        <PureContainer putInto={contentName.body}>
            <div visible={false}>details</div>
            <div visible={false}>slots</div>
            <div visible={false}>no such device</div>
        </PureContainer>
    </div>
);
