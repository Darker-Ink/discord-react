import type { ScrollElements } from './createScrollElements';

/** A position this close to the end counts as the end, since browsers round it. */
const END_TOLERANCE = 2;

/** Something that was in view, and how far it was from the top of the view. */
export interface Anchor {
  element: Element;
  offset: number;
}

interface ScrollTarget {
  element: Element;
  align: 'top' | 'middle';

  /** Space to leave above it. */
  padding?: number;

  isAnimated?: boolean;
}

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
export const createScrollKeeper = (elements: ScrollElements, onEndChange: (isAtEnd: boolean) => void) => {
  let anchors: Anchor[] = [];
  let isAtEnd = false;
  let hasMoreAfter = false;
  let last = { scrollTop: 0, scrollHeight: 0, offsetHeight: 0 };

  const setAtEnd = (value: boolean) => {
    if (value !== isAtEnd) {
      isAtEnd = value;
      onEndChange(value);
    }
  };

  const findAnchors = (): Anchor[] => {
    const node = elements.scroller?.getScrollerNode();
    const list = elements.list;

    if (!node || !list) {
      return [];
    }

    const viewTop = getTop(node);
    const viewBottom = viewTop + node.offsetHeight;
    const first = findFirstBelow(list.children, viewTop);
    const found: Anchor[] = [];

    for (let index = first; index < list.children.length; index += 1) {
      const element = list.children[index];
      const top = getTop(element);

      if (top > viewBottom && found.length > 0) {
        break;
      }

      found.push({ element, offset: top - viewTop });
    }

    return found;
  };

  /** Call it when nothing changed since the last time except the position. */
  const remember = () => {
    const state = elements.scroller?.getScrollerState();

    if (!state) {
      return;
    }

    const { scrollTop, scrollHeight, offsetHeight } = state;

    last = { scrollTop, scrollHeight, offsetHeight };
    setAtEnd(!hasMoreAfter && scrollTop + offsetHeight >= scrollHeight - END_TOLERANCE);
    anchors = isAtEnd ? [] : findAnchors();
  };

  /** Goes back to what was in view. `scrolled` is how far the user scrolled since then. */
  const restore = (scrolled = 0) => {
    const scroller = elements.scroller;
    const node = scroller?.getScrollerNode();

    if (!scroller || !node) {
      return;
    }

    if (isAtEnd && !hasMoreAfter) {
      scroller.scrollTo({ to: Number.MAX_SAFE_INTEGER });
    } else {
      const anchor = anchors.find(({ element }) => element.isConnected);
      const moved = anchor ? getTop(anchor.element) - getTop(node) - anchor.offset + scrolled : 0;

      if (Math.abs(moved) >= 1) {
        scroller.mergeTo({ to: node.scrollTop + moved });
      }
    }

    remember();
  };

  const scrollToElement = (target: ScrollTarget) => {
    const { element, align, padding = 0, isAnimated = false } = target;
    const scroller = elements.scroller;
    const node = scroller?.getScrollerNode();

    if (!scroller || !node) {
      return;
    }

    const getPosition = () => {
      const { top, height } = element.getBoundingClientRect();
      const position = top - getTop(node) + node.scrollTop;

      // The start of something tall is more useful than its middle.
      return align === 'middle'
        ? Math.min(position - (node.offsetHeight - height) / 2, position - padding)
        : position - padding;
    };

    setAtEnd(false);

    scroller.scrollTo({
      to: getPosition(),
      animate: isAnimated,

      // Images that loaded on the way can have moved it.
      callback: isAnimated
        ? () => requestAnimationFrame(() => scrollToElement({ ...target, isAnimated: false }))
        : remember,
    });
  };

  const scrollToEnd = (isAnimated = false) => {
    setAtEnd(!isAnimated && !hasMoreAfter);

    elements.scroller?.scrollTo({
      to: Number.MAX_SAFE_INTEGER,
      animate: isAnimated,
      callback: isAnimated ? () => requestAnimationFrame(() => scrollToEnd()) : remember,
    });
  };

  return {
    remember,
    restore: () => restore(),
    scrollToElement,
    scrollToEnd,

    handleScroll: () => {
      const state = elements.scroller?.getScrollerState();

      if (!state) {
        return;
      }

      const scrolled = state.scrollTop - last.scrollTop;
      const isResized = state.scrollHeight !== last.scrollHeight || state.offsetHeight !== last.offsetHeight;

      // Both can happen in one frame. Scrolling up leaves the end, so then the new position is what counts.
      if (isResized && !(isAtEnd && scrolled < 0)) {
        restore(scrolled);
      } else {
        remember();
      }
    },

    /** While there's a gap to the newest messages, the end isn't really the end. */
    setHasMoreAfter: (value: boolean) => {
      hasMoreAfter = value;

      if (value) {
        setAtEnd(false);
      }
    },

    /** What's in view, from top to bottom. Nothing at the end, since that's a place of its own. */
    getAnchors: () => anchors,
  };
};

export type ScrollKeeper = ReturnType<typeof createScrollKeeper>;
