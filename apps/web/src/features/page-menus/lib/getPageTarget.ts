/** What the menu of the page is about. */
export type PageTarget =
  | { kind: 'field'; element: HTMLElement; isComposer: boolean }
  | { kind: 'image'; src: string }
  | { kind: 'link'; href: string; label: string }
  | { kind: 'text' };

/** These aren't for text. */
const isButton = (element: Element) => element instanceof HTMLInputElement && element.type === 'checkbox';

const findField = (target: Element) => target.closest<HTMLElement>('input, textarea, [contenteditable=true]');

export const getSelectedText = (target: Element) => target.ownerDocument.getSelection()?.toString() ?? '';

/** Null where a right click does nothing. */
export const getPageTarget = (target: Element): PageTarget | null => {
  const field = findField(target);

  if (field) {
    return isButton(field)
      ? null
      : { kind: 'field', element: field, isComposer: field.closest('[data-composer]') !== null };
  }

  if (getComputedStyle(target).userSelect === 'none') {
    return null;
  }

  const image = target.closest<HTMLImageElement>('[src]');

  if (image) {
    return { kind: 'image', src: image.src };
  }

  const link = target.closest<HTMLAnchorElement>('a[href]');

  if (link) {
    return { kind: 'link', href: link.href, label: link.textContent };
  }

  return getSelectedText(target) ? { kind: 'text' } : null;
};
