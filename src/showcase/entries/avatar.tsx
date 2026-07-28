import { createFunctionalComponent } from "cx/ui";

import { Avatar, UserBlock } from "../../components/avatar";

/**
 * Showcase entry for the Telco DS **Avatar** (page `405:1404`, set `275:179`) and its
 * "User Block" (`275:198`). Mapped as custom kind-3 components (no cx Avatar widget;
 * see `components/avatar/model.ts`).
 *
 * A static 40px circle in two content-driven variants — **Image** (pass `image`) and
 * **Initial** (pass `initials`, no image) — plus **UserBlock**, which pairs an avatar
 * with a semibold title over a regular name.
 *
 * The Avatar has no interactive state in the DS (no State axis) — purely
 * presentational, so there are no hover/focus states to spec (pitfalls P6 N/A).
 */

// Inline SVG silhouette used as the demo "photo" — a durable placeholder (no expiring
// Figma export URL, no network dependency). Not an inline style; it's an <img src>.
const demoPhoto =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Crect width='40' height='40' fill='%23d4d4d8'/%3E%3Ccircle cx='20' cy='16' r='7' fill='%23a1a1aa'/%3E%3Cpath d='M6 38c0-8 6-12 14-12s14 4 14 12' fill='%23a1a1aa'/%3E%3C/svg%3E";

export const AvatarShowcase = createFunctionalComponent(() => (
    <div class="flex flex-col gap-8 max-w-3xl">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Avatar</h1>
            <p class="text-sm text-global-text-subtle">
                Custom component (cx has no Avatar widget). A static 40px circle in two
                content-driven variants: pass <code>image</code> for a cover photo, or{" "}
                <code>initials</code> (no image) for a lettered circle.{" "}
                <code>UserBlock</code> pairs an avatar with a title + name.
            </p>
        </header>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                Variants
            </h2>
            <div class="flex flex-wrap items-center gap-4 p-5 rounded-md border border-global-border bg-surface-background">
                <Avatar image={demoPhoto} alt="Jane Doe" />
                <Avatar initials="N" />
            </div>
        </section>

        <section class="flex flex-col gap-3">
            <h2 class="text-xs font-semibold uppercase tracking-wide text-global-text-subtle">
                User Block
            </h2>
            <div class="flex flex-wrap items-center gap-8 p-5 rounded-md border border-global-border bg-surface-background">
                <UserBlock image={demoPhoto} title="Title" name="Name Surname" />
                <UserBlock initials="N" title="Title" name="Name Surname" />
            </div>
        </section>
    </div>
));
