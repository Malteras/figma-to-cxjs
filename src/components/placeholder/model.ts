import { NoteProps } from "../note/model";

/**
 * Props for the {@link Placeholder} wrapper — see `./index.tsx`.
 *
 * Identical to the block it wraps, because all the wrapper adds is the name of the spot
 * in the frame the block lands in. Aliased rather than re-declared so the two cannot
 * drift apart.
 */
export type PlaceholderProps = NoteProps;
