import type { ShortcutId } from './shortcutKeys';

interface ShortcutTarget {
  /** The window that it's in. */
  view: Window;

  /** Returns false to leave it to another one. */
  run: (event: KeyboardEvent) => boolean | void;
}

/** What's on the screen and does something for a shortcut. */
const targets: Partial<Record<ShortcutId, ShortcutTarget[]>> = {};

/** Gives back what to call when it's gone. */
export const addShortcutTarget = (id: ShortcutId, target: ShortcutTarget) => {
  targets[id] = [...(targets[id] ?? []), target];

  return () => {
    targets[id] = targets[id]?.filter((other) => other !== target);
  };
};

/** Runs the one that came last, in the window with the key. Says whether there was one. */
export const runShortcutTarget = (id: ShortcutId, event: KeyboardEvent) =>
  targets[id]?.toReversed().some(({ view, run }) => view === event.view && run(event) !== false) ?? false;
