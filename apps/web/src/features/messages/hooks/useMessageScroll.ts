import { isNewer, type History, type Message } from '@discord/core';
import { AccessibilityPreferencesContext, useRenderWindow } from 'discord-mana';
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPageTrigger, LOAD_DISTANCE } from '@/features/messages/lib/createPageTrigger';
import { createScrollElements } from '@/features/messages/lib/createScrollElements';
import { createScrollKeeper } from '@/features/messages/lib/createScrollKeeper';
import { findKeptMessages } from '@/features/messages/lib/findKeptMessages';
import { getMessageElement, getMessageId } from '@/features/messages/lib/messageElements';
import { getSavedPosition, savePosition, type SavedPosition } from '@/features/messages/lib/savedPositions';
import { client } from '@/shared/lib/client';
import type { HistoryLoader } from './useHistory';
import type { Jump } from './useJump';
import { useScrollGestures } from './useScrollGestures';

/** With more messages than this, the ones that are far from the view are taken out. */
const MAX_SHOWN = 150;

/** The bar with the number of new messages covers most of this. */
const NEW_MESSAGES_BAR = 48;

/** Above a message that's jumped to and doesn't fit in the middle. */
const JUMP_PADDING = 16;

interface MessageScrollOptions {
  channelId: string;
  history: History;
  loader: HistoryLoader;
  jump: Jump | null;
}

/** The message to go to. Undefined when it isn't loaded. */
const findTarget = ({ messages, hasMoreBefore }: History, { messageId, kind }: Jump): Message | undefined => {
  if (kind === 'exact') {
    return messages.find(({ id }) => id === messageId);
  }

  const isInLoadedPart = !hasMoreBefore || isNewer(messageId, messages.at(0)?.id);

  return isInLoadedPart ? messages.find(({ id }) => isNewer(id, messageId)) : undefined;
};

/** What's the closest when a message was deleted. */
const findNearest = ({ messages }: History, messageId: string) => {
  return messages.find(({ id }) => isNewer(id, messageId)) ?? messages.at(-1);
};

/** Decides where the messages are scrolled to, and loads more of them when that's close to an end. */
export const useMessageScroll = ({ channelId, history, loader, jump }: MessageScrollOptions) => {
  const view = useRenderWindow();
  const { reducedMotion } = useContext(AccessibilityPreferencesContext);

  // Not until the messages are there, since the channel is marked as read when it's true.
  const [isAtEnd, setIsAtEnd] = useState(false);

  const isPositioned = useRef(false);
  const handledJump = useRef(0);
  const requestedJump = useRef(0);

  /** Requested is when the newest messages weren't loaded. */
  const goingToEnd = useRef<'no' | 'yes' | 'requested'>('no');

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
    const target = findTarget(history, current) ?? (wasRequested ? findNearest(history, current.messageId) : undefined);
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
      const isAnimated = isPositioned.current && !reducedMotion.enabled;

      // Other messages took the place of what was in view, so it comes from the side where that was.
      if (isAnimated && wasRequested) {
        keeper.startFrom(isNewer(target.id, shown.current.messages.at(0)?.id) ? 'top' : 'bottom');
      }

      keeper.scrollToElement({
        element,
        align: isExact ? 'middle' : 'top',
        padding: isExact ? JUMP_PADDING : NEW_MESSAGES_BAR,
        isAnimated,
      });
    }

    return true;
  };

  const goToStart = () => {
    const saved = getSavedPosition(channelId);
    const element = saved && getMessageElement(view.document, channelId, saved.messageId);

    if (elements.unreadDivider) {
      keeper.scrollToElement({ element: elements.unreadDivider, align: 'top', padding: NEW_MESSAGES_BAR });
    } else if (saved && element) {
      keeper.scrollToElement({ element, align: 'top', padding: saved.offset });
    } else {
      keeper.scrollToEnd();
    }
  };

  const loadStart = () => {
    const position = getPosition();

    if (jump && jump.key !== handledJump.current) {
      requestedJump.current = jump.key;
      loader.loadAround(jump.messageId);
    } else if (position) {
      // After a reconnect, there can be a gap between what's in view and the newest messages.
      loader.loadAround(position.messageId);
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

    pages.handleRender(history);
    shown.current = history;

    trim();
    loadIfNeeded();
  });

  const { isLoaded, isLoading, hasFailed } = history;

  useEffect(() => {
    if (!isLoaded && !isLoading && !hasFailed) {
      loadStart();
    }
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

  useLayoutEffect(() => () => savePosition(channelId, getPosition()), [getPosition, channelId]);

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
