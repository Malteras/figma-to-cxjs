import { StringProp } from "cx/ui";

/** Props for the {@link Note} block — see `./index.tsx`. */
export interface NoteProps {
    /** the heading — usually the screen's own name, said the way its crumb trail says it */
    title: StringProp;
    /** one sentence saying what is missing and why */
    note: StringProp;
}
