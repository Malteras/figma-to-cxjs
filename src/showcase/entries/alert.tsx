import { createModel } from "cx/data";
import { createFunctionalComponent } from "cx/ui";
import { Button, PrivateStore } from "cx/widgets";

import { Alert } from "../../components/alert";
import { Section } from "../../components/section";

/**
 * Showcase entry for the Telco DS **Alert** — a functional component that extends
 * the cx `Toast` overlay (see `components/alert/model.ts`). Source of truth: the DS
 * "Alerts, Tag & Toasts" page (file `YNlF4oqlgUjnRPRW7AWVZg`, node `201:635`) → the
 * "Alert" section `273:593` → frame `275:69` "Alerts". Three variants only —
 * `Danger` / `Warning` / `Positive` (NO Default/Neutral).
 *
 * Two sections: a **static reference** row (each mod rendered `inline`, in flow, so
 * all three are visible at once — the Figma spec-sheet look), and **live triggers** —
 * one button per mod that opens the alert as a top-center overlay ("standard alert
 * position"), auto-dismissing after 4s or via the ✕. Because `open` is a store
 * binding, cx's overlay `dismiss()` resets it, so every trigger is re-fireable.
 *
 * ⚠️ MANDATORY STATES (pitfalls P6): the DS specs no hover/focus for the close ✕.
 * The a11y defaults (opacity hover + `--cx-theme-focus-box-shadow` ring) live in the
 * component SCSS and are flagged to the UI designer (Marko Sikirica).
 */
const { $local } = createModel<{
    $local: {
        dangerOpen: boolean;
        warningOpen: boolean;
        positiveOpen: boolean;
    };
}>();

/** cx invokes native-element handlers with `(event, instance)`. */
type StoreInstance = { store: { set: (accessor: unknown, value: unknown) => void } };

export const AlertShowcase = createFunctionalComponent(() => (
    <div class="flex max-w-3xl flex-col gap-8">
        <header class="flex flex-col gap-1">
            <h1 class="text-xl font-semibold text-global-text">Alert</h1>
            <p class="text-sm text-global-text-subtle">
                A functional component that extends the cx <code>Toast</code> overlay —
                the DS banner content (<code>alert-circle</code> icon, Title / Body, and
                a close ✕) rendered in the top-center toaster, styled to the DS{" "}
                <code>{"{mod}"}/background-subtle</code> fill in the mod's{" "}
                <code>{"{mod}"}/text</code> colour. Mods:{" "}
                <code>danger</code> / <code>warning</code> / <code>positive</code>{" "}
                (there is no neutral variant).
            </p>
        </header>

        <Section title="Static reference (inline)">
            <div class="flex flex-col items-start gap-3">
                <p class="text-sm text-global-text-subtle">
                    The three DS variants rendered <code>inline</code> (in document
                    flow, no portal) so all mods are visible at once. Title + Body; no
                    close affordance.
                </p>
                <Alert inline mod="danger" title="Title" text="Body Text" />
                <Alert inline mod="warning" title="Title" text="Body Text" />
                <Alert inline mod="positive" title="Title" text="Body Text" />
            </div>
        </Section>

        <PrivateStore>
            <Section title="Live — top-center overlay">
                <div class="flex flex-col gap-3">
                    <p class="text-sm text-global-text-subtle">
                        Each button opens its alert in the standard alert position (top
                        center). It auto-dismisses after 4s or via the ✕. Because{" "}
                        <code>open</code> is bound, each trigger is re-fireable.
                    </p>
                    <div class="flex flex-wrap gap-2">
                        <Button
                            text="Danger"
                            onClick={(_e, { store }: StoreInstance) =>
                                store.set($local.dangerOpen, true)
                            }
                        />
                        <Button
                            text="Warning"
                            onClick={(_e, { store }: StoreInstance) =>
                                store.set($local.warningOpen, true)
                            }
                        />
                        <Button
                            text="Positive"
                            onClick={(_e, { store }: StoreInstance) =>
                                store.set($local.positiveOpen, true)
                            }
                        />
                    </div>

                    <Alert
                        mod="danger"
                        title="Title"
                        text="Body Text"
                        open={$local.dangerOpen}
                        timeout={4000}
                        onClose={(_e, { store }: StoreInstance) =>
                            store.set($local.dangerOpen, false)
                        }
                    />
                    <Alert
                        mod="warning"
                        title="Title"
                        text="Body Text"
                        open={$local.warningOpen}
                        timeout={4000}
                        onClose={(_e, { store }: StoreInstance) =>
                            store.set($local.warningOpen, false)
                        }
                    />
                    <Alert
                        mod="positive"
                        title="Title"
                        text="Body Text"
                        open={$local.positiveOpen}
                        timeout={4000}
                        onClose={(_e, { store }: StoreInstance) =>
                            store.set($local.positiveOpen, false)
                        }
                    />
                </div>
            </Section>
        </PrivateStore>
    </div>
));
