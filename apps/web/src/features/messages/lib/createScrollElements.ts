import type { AdvancedScrollerHandle } from 'discord-mana';

export interface ScrollElements {
  scroller: AdvancedScrollerHandle | null;

  /** Everything that scrolls. */
  content: Element | null;

  /** The messages and the lines between them. */
  list: Element | null;

  topPlaceholder: HTMLElement | null;
  bottomPlaceholder: HTMLElement | null;
  unreadDivider: Element | null;
}

/** The elements that scrolling needs, and callbacks for the `ref`s that fill them in. */
export const createScrollElements = () => {
  const elements: ScrollElements = {
    scroller: null,
    content: null,
    list: null,
    topPlaceholder: null,
    bottomPlaceholder: null,
    unreadDivider: null,
  };

  const attach = <Name extends keyof ScrollElements>(name: Name) => {
    return (element: ScrollElements[Name]) => {
      elements[name] = element;
    };
  };

  return {
    elements,

    attach: {
      scroller: attach('scroller'),
      content: attach('content'),
      list: attach('list'),
      topPlaceholder: attach('topPlaceholder'),
      bottomPlaceholder: attach('bottomPlaceholder'),
      unreadDivider: attach('unreadDivider'),
    },
  };
};

export type AttachScrollElements = ReturnType<typeof createScrollElements>['attach'];
