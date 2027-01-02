import type { ScrollElements } from './createScrollElements';

/** A position this close to the end counts as the end, since browsers round it. */
const END_TOLERANCE = 2;

/** What's moved less than this isn't moved back. */
const MOVE_TOLERANCE = 0.5;

/** A message that was in view. The places are in everything that scrolls, so scrolling doesn't change them. */
interface Anchor {
  element: Element;
  top: number;
  bottom: number;
}

interface ScrollTarget {
  element: Element;
  align: 'top' | 'middle';

  /** Space to leave above it. */
  padding?: number;

  isAnimated?: boolean;
}

interface RestoreOptions {
  /** Whether messages were added before or after the others, in place of the placeholders. */
  isNewPage?: boolean;
}

interface ScrollKeeperOptions {
  elements: ScrollElements;

  /** The lines between messages don't count. They go elsewhere when messages are added above them. */
  isMessage: (element: Element) => boolean;

  onEndChange: (isAtEnd: boolean) => void;

  /** After something was scrolled to. */
  onArrive: () => void;
}

/** How far under the middle a message goes, as Discord has it. */
const MIDDLE_OFFSET = 8;

const getTop = (element: Element) => element.getBoundingClientRect().top;

/** The first child that's in view or under it. They're from top to bottom, so half can be skipped every time. */
const findFirstBelow = (children: HTMLCollection, viewTop: number) => {
  let start = 0;
  let end = children.length;

  while (start < end) {
    const middle = (start + end) >> 1;

    if (children[middle].getBoundingClientRect().bottom > viewTop) {
      end = middle;
    } else {
      start = middle + 1;
    }
  }

  return start;
};

/**
 * Keeps what's in view where it is while messages get added, removed or change their height. At the end it stays at the
 * end. Browsers can do some of this, but not Safari, and none of them do at the very top.
 */
export const createScrollKeeper = ({ elements, isMessage, onEndChange, onArrive }: ScrollKeeperOptions) => {
  let anchors: Anchor[] = [];
  let isAtEnd = false;
  let hasMoreAfter = false;
  let last = { scrollTop: 0, scrollHeight: 0, offsetHeight: 0 };

  /** Browsers round the position. This is what's missing, so that it doesn't add up. */
  let remainder = 0;

  /** Where an animation is going. The height can change on the way. */
  let getDestination: (() => number) | null = null;

  const getNode = () => elements.scroller?.getScrollerNode() ?? null;

  const setAtEnd = (value: boolean) => {
    if (value !== isAtEnd) {
      isAtEnd = value;
      onEndChange(value);
    }
  };

  const measure = (element: Element, node: Element): Anchor => {
    const { top, bottom } = element.getBoundingClientRect();
    const start = getTop(node) - node.scrollTop;

    return { element, top: top - start, bottom: bottom - start };
  };

  /** The messages in view, or the closest one. */
  const findAnchors = (node: HTMLElement): Anchor[] => {
    const children = elements.list?.children;

    if (!children) {
      return [];
    }

    const viewBottom = node.scrollTop + node.offsetHeight;
    const first = findFirstBelow(children, getTop(node));
    const found: Anchor[] = [];

    for (let index = first; index < children.length; index += 1) {
      if (isMessage(children[index])) {
        const anchor = measure(children[index], node);

        if (anchor.top > viewBottom && found.length > 0) {
          break;
        }

        found.push(anchor);
      }
    }

    for (let index = first - 1; index >= 0 && found.length === 0; index -= 1) {
      if (isMessage(children[index])) {
        found.push(measure(children[index], node));
      }
    }

    return found;
  };

  /** Call it when nothing changed since the last time except the position. */
  const remember = () => {
    const state = elements.scroller?.getScrollerState();
    const node = getNode();

    if (!state || !node) {
      return;
    }

    const { scrollTop, scrollHeight, offsetHeight } = state;
    const isAtBottom = scrollTop + offsetHeight >= scrollHeight - END_TOLERANCE;

    if (scrollTop !== last.scrollTop) {
      remainder = 0;
    }

    last = { scrollTop, scrollHeight, offsetHeight };
    setAtEnd(!hasMoreAfter && !getDestination && isAtBottom);
    anchors = findAnchors(node);
  };

  /** When the start of a message is in view, it's what people read. What's cut off at the top can change unseen. */
  const findAnchor = () => {
    const connected = anchors.filter(({ element }) => element.isConnected);

    return connected.find(({ top }) => top >= last.scrollTop) ?? connected.at(0);
  };

  /** Where to scroll to, so that what was in view still is. */
  const getKeptPosition = (node: HTMLElement, { isNewPage = false }: RestoreOptions) => {
    const { scrollTop, scrollHeight, offsetHeight } = node;
    const end = scrollHeight - offsetHeight;

    // When it gets shorter, browsers scroll up to the new end.
    const isCutOff = last.scrollTop > end && scrollTop >= end - END_TOLERANCE;
    const position = isCutOff ? last.scrollTop : scrollTop + (scrollTop === last.scrollTop ? remainder : 0);
    const anchor = findAnchor();

    if (!anchor) {
      return position;
    }

    const { top, bottom } = measure(anchor.element, node);

    if (!isNewPage) {
      return position + top - anchor.top;
    }

    // The first message loses its name and avatar when the one above it has them, so its text is what stays.
    const kept = position + bottom - anchor.bottom;

    // From between the placeholders it goes to the closest messages that took their place.
    return Math.min(Math.max(kept, top - offsetHeight), bottom);
  };

  /** Call it when the height could have changed. The user can have scrolled too. */
  const restore = (options: RestoreOptions = {}) => {
    const scroller = elements.scroller;
    const node = getNode();

    if (!scroller || !node) {
      return;
    }

    const end = node.scrollHeight - node.offsetHeight;
    const hasLeftEnd = node.scrollTop < last.scrollTop - 1 && node.scrollTop < end - END_TOLERANCE;

    if (isAtEnd && !hasMoreAfter && !hasLeftEnd) {
      if (node.scrollTop < end) {
        scroller.scrollTo({ to: Number.MAX_SAFE_INTEGER });
      }
    } else {
      const position = getKeptPosition(node, options);

      if (Math.abs(position - node.scrollTop) >= MOVE_TOLERANCE) {
        scroller.mergeTo({ to: position });
      }

      if (getDestination) {
        const destination = getDestination();

        // In a busy channel the end keeps moving away, and it would take long to get there.
        const isAlmostAtEnd = destination >= end && end - node.scrollTop < node.offsetHeight;

        scroller.scrollTo({ to: destination, animate: !isAlmostAtEnd });
      }

      remember();
      remainder = Math.abs(position - last.scrollTop) < 1 ? position - last.scrollTop : 0;

      return;
    }

    remember();
  };

  const scrollTo = (getPosition: () => number, isAnimated: boolean) => {
    getDestination = isAnimated ? getPosition : null;
    setAtEnd(false);

    elements.scroller?.scrollTo({
      to: getPosition(),
      animate: isAnimated,

      callback: () => {
        getDestination = null;
        remember();
        onArrive();
      },
    });
  };

  return {
    remember,
    restore,

    scrollToElement: ({ element, align, padding = 0, isAnimated = false }: ScrollTarget) => {
      scrollTo(() => {
        const node = getNode();

        if (!node || !element.isConnected) {
          return last.scrollTop;
        }

        const { top, bottom } = measure(element, node);

        // The start of something tall is more useful than its middle.
        return align === 'middle'
          ? Math.min(top - (node.offsetHeight - (bottom - top)) / 2 - MIDDLE_OFFSET, top - padding)
          : top - padding;
      }, isAnimated);
    },

    scrollToStart: () => scrollTo(() => 0, false),
    scrollToEnd: (isAnimated = false) => scrollTo(() => Number.MAX_SAFE_INTEGER, isAnimated),

    /** Goes to one of the ends without an animation, to come from there. */
    startFrom: (side: 'top' | 'bottom') => {
      elements.scroller?.scrollTo({ to: side === 'top' ? 0 : Number.MAX_SAFE_INTEGER });
    },

    /** Returns whether it was scrolled by the user or an animation, and not to keep the messages where they are. */
    handleScroll: () => {
      const state = elements.scroller?.getScrollerState();
      const isResized = state?.scrollHeight !== last.scrollHeight || state.offsetHeight !== last.offsetHeight;
      const isMoved = state?.scrollTop !== last.scrollTop;

      // Both can happen in one frame.
      if (isResized) {
        restore();
      } else {
        remember();
      }

      return isMoved && !isResized;
    },

    /** While there's a gap to the newest messages, the end isn't really the end. */
    setHasMoreAfter: (value: boolean) => {
      hasMoreAfter = value;

      if (value) {
        setAtEnd(false);
      }
    },

    isAnimating: () => getDestination !== null,

    /** Ends an animation where it is, like when the user scrolls. */
    stop: () => {
      if (getDestination) {
        elements.scroller?.spring.cancel();
      }
    },

    /** The messages in view, from top to bottom, and how far the first one is from the top of the view. */
    getView: () => {
      const anchor = anchors.find(({ top }) => top >= last.scrollTop) ?? anchors.at(0);

      return anchor
        ? {
            elements: anchors.map(({ element }) => element),
            anchor: anchor.element,
            offset: anchor.top - last.scrollTop,
          }
        : null;
    },

    isAtEnd: () => isAtEnd,
  };
};

export type ScrollKeeper = ReturnType<typeof createScrollKeeper>;
