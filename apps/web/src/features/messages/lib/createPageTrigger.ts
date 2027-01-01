import type { History } from '@discord/core';
import type { HistoryLoader } from '@/features/messages/hooks/useHistory';
import type { ScrollElements } from './createScrollElements';

/** More messages start loading this far before the user gets to where they end. */
export const LOAD_DISTANCE = 500;

/** A channel with new messages opens at their line. Older ones would move it up, so they wait for the user to scroll. */
const UNREAD_LOAD_DISTANCE = -18;

/** A page that's less high than this has nothing to see, like when all of it is hidden. */
const MIN_PAGE_HEIGHT = 100;

/** Loads more messages when the end of the loaded ones comes close. */
export const createPageTrigger = (elements: ScrollElements, loader: HistoryLoader) => {
  /** What's on the screen. When something newer comes, it's too early to tell what's missing. */
  let shown: History | null = null;

  let hasUnread = false;
  let hasScrolled = false;

  /** Of everything that scrolls, when a page was requested. */
  let heightBefore: number | null = null;

  /** When a page had nothing to see, the next one waits until the user scrolls. Otherwise it could go on for long. */
  let waitsForUser = false;

  /** While the scrollbar is dragged, a different height would move it away from the pointer. */
  let isDragging = false;

  const loadIfNeeded = () => {
    const state = elements.scroller?.getScrollerState();

    if (!state || waitsForUser || isDragging || shown !== loader.getHistory()) {
      return;
    }

    const { scrollTop, scrollHeight, offsetHeight } = state;
    const fromStart = scrollTop - (elements.topPlaceholder?.offsetHeight ?? 0);
    const fromEnd = scrollHeight - offsetHeight - scrollTop - (elements.bottomPlaceholder?.offsetHeight ?? 0);

    const startDistance = hasUnread && !hasScrolled ? UNREAD_LOAD_DISTANCE : LOAD_DISTANCE;

    const isLoading =
      (fromStart < startDistance && loader.loadOlder()) || (fromEnd < LOAD_DISTANCE && loader.loadNewer());

    if (isLoading) {
      heightBefore = scrollHeight;
    }
  };

  return {
    loadIfNeeded,

    /** Call it when the messages are on the screen. */
    handleRender: (history: History, hasUnreadLine: boolean) => {
      shown = history;
      hasUnread = hasUnreadLine;

      if (history.isLoading) {
        return;
      }

      const height = elements.scroller?.getScrollerState().scrollHeight ?? 0;

      if (heightBefore !== null) {
        waitsForUser = height - heightBefore < MIN_PAGE_HEIGHT;
        heightBefore = null;
      }
    },

    handleUserScroll: () => {
      hasScrolled = true;
      waitsForUser = false;
    },

    setDragging: (value: boolean) => {
      isDragging = value;

      if (!value) {
        waitsForUser = false;
        loadIfNeeded();
      }
    },
  };
};
