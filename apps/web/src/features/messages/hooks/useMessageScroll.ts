import { isNewer, type History } from '@discord/core';
import { AccessibilityPreferencesContext, useRenderWindow } from 'discord-mana';
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPageTrigger, LOAD_DISTANCE } from '@/features/messages/lib/createPageTrigger';
import { createScrollElements } from '@/features/messages/lib/createScrollElements';
import { createScrollKeeper } from '@/features/messages/lib/createScrollKeeper';
import { findJumpTarget, findNearestMessage } from '@/features/messages/lib/findJumpTarget';
import { findKeptMessages } from '@/features/messages/lib/findKeptMessages';
import { getMessageElement, getMessageId } from '@/features/messages/lib/messageElements';
import { getThreadStart, type ThreadStart } from '@/features/messages/lib/getThreadStart';
import { getSavedPosition, savePosition, type SavedPosition } from '@/features/messages/lib/savedPositions';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { client } from '@/shared/lib/client';
import type { HistoryLoader } from './useHistory';
import type { Jump } from './useJump';
import { useScrollGestures } from './useScrollGestures';

/** With more messages than this, the ones that are far from the view are taken out. */
const MAX_SHOWN = 150;

/** The bar with the number of new messages covers most of this. */
const NEW_MESSAGES_BAR = 48;

/** In posts, their reactions and buttons are there too. */
const NEW_MESSAGES_BAR_IN_POST = 80;

/** Above a message that's jumped to and doesn't fit in the middle. */
const JUMP_PADDING = 16;

interface MessageScrollOptions {
  channelId: string;

  /** Whether it's a post in a forum. */
  isPost: boolean;

  history: History;
  loader: HistoryLoader;
  jump: Jump | null;

  /** There's a line above this one. */
  firstUnreadId: string | null;
}

/** Decides where the messages are scrolled to, and loads more of them when that's close to an end. */
export const useMessageScroll = ({ channelId, isPost, history, loader, jump, firstUnreadId }: MessageScrollOptions) => {
  const view = useRenderWindow();
  const barHeight = isPost ? NEW_MESSAGES_BAR_IN_POST : NEW_MESSAGES_BAR;
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  // Not until the messages are there, since the channel is marked as read when it's true.
  const [isAtEnd, setIsAtEnd] = useState(false);

  const isPositioned = useRef(false);

  /** What failed the last time is tried again when the channel is opened. */
  const isJustOpened = useRef(true);

  const handledJump = useRef(0);
  const requestedJump = useRef(0);

  /** Requested is when the newest messages weren't loaded. */
  const goingToEnd = useRef<'no' | 'yes' | 'requested'>('no');

  /** Only for threads that don't open at the end. */
  const threadStart = useRef<ThreadStart | null>(null);

  /** What was shown after the last render. */
  const shown = useRef<History>(history);

  const [{ elements, attach }] = useState(createScrollElements);

  const [pages] = useState(() => createPageTrigger(elements, loader));

  const [keeper] = useState(() => {
    return createScrollKeeper({
      elements,
      isMessage: (element) => getMessageId(channelId, element) !== undefined,
      onEndChange: setIsAtEnd,
      onArrive: pages.loadIfNeeded,
    });
  });

  const scrollPage = (direction: 'scrollPageUp' | 'scrollPageDown') => {
    keeper.stop();
    elements.scroller?.[direction]({ animate: !reducedMotion.enabled });
  };

  useShortcutTarget('scrollUp', () => scrollPage('scrollPageUp'));
  useShortcutTarget('scrollDown', () => scrollPage('scrollPageDown'));

  useScrollGestures({ elements, onStart: keeper.stop, onDragChange: pages.setDragging });

  const loadIfNeeded = useCallback(() => {
    if (isPositioned.current && !keeper.isAnimating()) {
      pages.loadIfNeeded();
    }
  }, [keeper, pages]);

  const restore = useCallback(
    (isNewPage = false) => {
      if (isPositioned.current) {
        keeper.restore({ isNewPage });
      } else {
        elements.scroller?.scrollTo({ to: Number.MAX_SAFE_INTEGER });
      }
    },
    [keeper, elements],
  );

  /** The place of the user. Null at the end, since that's a place of its own. */
  const getPosition = useCallback((): SavedPosition | null => {
    const current = keeper.isAtEnd() ? null : keeper.getView();
    const messageId = current && getMessageId(channelId, current.anchor);

    return messageId ? { messageId, offset: current.offset } : null;
  }, [keeper, channelId]);

  /** Keeps the list short. Nothing close to what's in view is taken out, so nothing moves. */
  const trim = () => {
    const current = keeper.getView();
    const isRendered = loader.getHistory() === history;
    const hasTooMany = history.messages.length > MAX_SHOWN;

    if (!current || !isRendered || !hasTooMany || history.isLoading || keeper.isAnimating()) {
      return;
    }

    const { firstId, lastId } = findKeptMessages({
      channelId,
      elements: current.elements,
      minDistance: LOAD_DISTANCE * 2,
    });

    client.messages.trim(channelId, { firstId, lastId });
  };

  /** Returns false when it has to wait until the message is loaded. */
  const goToJump = (current: Jump) => {
    const wasRequested = requestedJump.current === current.key;

    const target =
      findJumpTarget(history, current) ?? (wasRequested ? findNearestMessage(history, current.messageId) : undefined);

    const element = target && getMessageElement(view.document, channelId, target.id);

    if (!history.isLoaded || history.isLoading || history.hasFailed) {
      return false;
    }

    if (!element && !wasRequested) {
      requestedJump.current = current.key;
      loader.loadAround(current.messageId);

      return false;
    }

    if (element) {
      const isExact = current.kind === 'exact';
      const isAnimated = isPositioned.current && !current.isInstant && !reducedMotion.enabled;

      // Other messages took the place of what was in view, so it comes from the side where that was.
      if (isAnimated && wasRequested) {
        keeper.startFrom(isNewer(target.id, shown.current.messages.at(0)?.id) ? 'top' : 'bottom');
      }

      keeper.scrollToElement({
        element,
        align: isExact ? 'middle' : 'top',
        padding: isExact ? JUMP_PADDING : barHeight,
        isAnimated,
      });
    }

    return true;
  };

  const goToStart = () => {
    const saved = getSavedPosition(channelId);
    const element = saved && getMessageElement(view.document, channelId, saved.messageId);
    const firstUnread = firstUnreadId && getMessageElement(view.document, channelId, firstUnreadId);

    if (threadStart.current?.place === 'top') {
      keeper.scrollToStart();
    } else if (threadStart.current && firstUnread) {
      keeper.scrollToElement({ element: firstUnread, align: 'middle', padding: barHeight });
    } else if (elements.unreadDivider) {
      keeper.scrollToElement({ element: elements.unreadDivider, align: 'top', padding: barHeight });
    } else if (saved && element) {
      keeper.scrollToElement({ element, align: 'top', padding: saved.offset });
    } else {
      keeper.scrollToEnd();
    }
  };

  const loadStart = () => {
    const position = getPosition();
    const start = isPositioned.current || getSavedPosition(channelId) ? null : getThreadStart(channelId);

    if (jump && jump.key !== handledJump.current) {
      requestedJump.current = jump.key;
      loader.loadAround(jump.messageId);
    } else if (position) {
      // After a reconnect, there can be a gap between what's in view and the newest messages.
      loader.loadAround(position.messageId);
    } else if (start) {
      threadStart.current = start;
      loader.loadStart(start.messageId);
    } else {
      loader.loadLatest();
    }
  };

  /** Returns false when the newest messages have to load first, or can't. */
  const arriveAtEnd = () => {
    const wasRequested = goingToEnd.current === 'requested';

    if (!history.hasMoreAfter) {
      goingToEnd.current = 'no';

      if (wasRequested && !reducedMotion.enabled) {
        keeper.startFrom('top');
      }

      keeper.scrollToEnd(wasRequested && !reducedMotion.enabled);

      return true;
    }

    if (wasRequested) {
      goingToEnd.current = 'no';
    } else {
      goingToEnd.current = 'requested';
      loader.loadLatest();
    }

    return false;
  };

  const handleNewPage = () => {
    const previous = shown.current;
    const isSameStart = history.messages.at(0)?.id === previous.messages.at(0)?.id;
    const isSameEnd = !previous.hasMoreAfter || history.messages.at(-1)?.id === previous.messages.at(-1)?.id;

    restore(!isSameStart || !isSameEnd);
  };

  // After every render, since each one can change the height.
  useLayoutEffect(() => {
    const { isLoaded, isLoading, hasMoreAfter } = history;

    keeper.setHasMoreAfter(hasMoreAfter);

    const isJumping = jump !== null && jump.key !== handledJump.current;
    const canGoToEnd = goingToEnd.current !== 'no' && isLoaded && !isLoading;

    if (canGoToEnd && arriveAtEnd()) {
      isPositioned.current = true;
    } else if (isJumping && goToJump(jump)) {
      handledJump.current = jump.key;
      isPositioned.current = true;
    } else if (!isPositioned.current && isLoaded && !isJumping) {
      isPositioned.current = true;
      goToStart();
    } else {
      handleNewPage();
    }

    pages.handleRender(history, firstUnreadId !== null);
    shown.current = history;

    trim();
    loadIfNeeded();
  });

  const { isLoaded, isLoading, hasFailed } = history;

  useEffect(() => {
    if (!isLoaded && !isLoading && (!hasFailed || isJustOpened.current)) {
      loadStart();
    }

    isJustOpened.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a jump to something that isn't loaded is loaded above.
  }, [isLoaded, isLoading, hasFailed]);

  useEffect(() => client.messages.setAtBottom(channelId, isAtEnd), [channelId, isAtEnd]);

  // Images, embeds and the window change the height without a render of the list.
  useLayoutEffect(() => {
    const observer = new (view as Window & typeof globalThis).ResizeObserver(() => {
      restore();
      loadIfNeeded();
    });

    for (const element of [elements.scroller?.getScrollerNode(), elements.content]) {
      if (element) {
        observer.observe(element);
      }
    }

    return () => observer.disconnect();
  }, [view, elements, restore, loadIfNeeded]);

  useLayoutEffect(
    () => () => {
      if (isPositioned.current) {
        savePosition(channelId, getPosition());
      }
    },
    [getPosition, channelId],
  );

  const onScroll = useCallback(() => {
    if (isPositioned.current && keeper.handleScroll()) {
      pages.handleUserScroll();
    }

    loadIfNeeded();
  }, [keeper, pages, loadIfNeeded]);

  /** To the newest message, also when it isn't loaded. */
  const goToEnd = useCallback(
    (isAnimated: boolean) => {
      if (loader.getHistory().hasMoreAfter) {
        goingToEnd.current = 'requested';
        loader.loadLatest();
      } else {
        keeper.scrollToEnd(isAnimated && !reducedMotion.enabled);
      }
    },
    [keeper, loader, reducedMotion.enabled],
  );

  // What the user sends is always in view.
  useEffect(() => {
    return client.subscribe('MESSAGE_SEND_START', ({ channel_id: id }) => {
      if (id === channelId) {
        goingToEnd.current = 'yes';
      }
    });
  }, [channelId]);

  return { isAtEnd, goToEnd, onScroll, attach };
};
