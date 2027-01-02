/** The menu of what has the focus. Without a place, menus open in the middle of it. */
export const openContextMenu = ({ target }: KeyboardEvent) => {
  const { activeElement, body } = (target as Element).ownerDocument;

  if (!activeElement || activeElement === body) {
    return false;
  }

  activeElement.dispatchEvent(new MouseEvent('contextmenu', { bubbles: true, cancelable: true }));
};
