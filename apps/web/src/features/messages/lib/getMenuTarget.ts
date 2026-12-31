export interface MenuTarget {
  /** The selected text, when the click was on it. */
  selection: string;

  link: string | null;
}

/** What the user right-clicked in a message. */
export const getMenuTarget = (target: Element): MenuTarget => {
  const selection = window.getSelection();
  const isOnSelection = selection?.containsNode(target, true) ?? false;

  return {
    selection: isOnSelection ? (selection?.toString().trim() ?? '') : '',
    link: target.closest<HTMLAnchorElement>('a[href]')?.href ?? null,
  };
};
