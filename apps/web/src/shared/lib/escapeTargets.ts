interface EscapeTarget {
  /** The window that it's in. */
  view: Window;

  close: () => void;

  /** Also while something else is open that uses the key. */
  isFirst?: boolean;
}

/** What's on the screen and closes with Escape wherever the focus is, in the order it came. */
const targets = new Set<EscapeTarget>();

/** Gives back what to call when it's gone. */
export const addEscapeTarget = (target: EscapeTarget) => {
  targets.add(target);

  return () => void targets.delete(target);
};

/** The last one that came. */
export const findEscapeTarget = (view: Window, isFirst = false) =>
  [...targets].findLast((target) => target.view === view && (!isFirst || target.isFirst));
