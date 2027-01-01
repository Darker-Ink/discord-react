/** The window that an element is in. Observers and events only work with the ones from there. */
export const getView = (element: Element) => element.ownerDocument.defaultView as Window & typeof globalThis;
