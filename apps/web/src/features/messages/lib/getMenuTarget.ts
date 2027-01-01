export interface MenuTarget {
  /** The selected text, when the click was on it. */
  selection: string;

  link: string | null;

  /** The address of a picture. */
  image: string | null;

  /** The person whose name, picture or mention was clicked. */
  userId: string | null;
}

/** What the user right-clicked in a message. */
export const getMenuTarget = (target: Element): MenuTarget => {
  const selection = target.ownerDocument.getSelection();
  const isOnSelection = selection?.containsNode(target, true) ?? false;

  return {
    selection: isOnSelection ? (selection?.toString().trim() ?? '') : '',
    link: target.closest('[href]')?.getAttribute('href') ?? null,
    image: target.closest<HTMLImageElement>('img')?.src ?? null,
    userId: target.closest<HTMLElement>('[data-user-id]')?.dataset.userId ?? null,
  };
};
