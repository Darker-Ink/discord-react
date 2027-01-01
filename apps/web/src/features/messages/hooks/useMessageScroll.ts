import { isNewer, type History, type Message } from '@discord/core';
import { AccessibilityPreferencesContext, useRenderWindow } from 'discord-mana';
import { useCallback, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createScrollElements } from '@/features/messages/lib/createScrollElements';
import { createScrollKeeper } from '@/features/messages/lib/createScrollKeeper';
import { getMessageElement, getViewedMessage } from '@/features/messages/lib/messageElements';
import { getSavedPosition, savePosition } from '@/features/messages/lib/savedPositions';
import { client } from '@/shared/lib/client';
import type { HistoryLoader } from './useHistory';
import type { Jump } from './useJump';

/** More messages start loading this far before the user gets to where they end. */
const LOAD_DISTANCE = 500;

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
  const isGoingToEnd = useRef(false);

  const [{ elements, attach }] = useState(createScrollElements);
  const [keeper] = useState(() => createScrollKeeper(elements, setIsAtEnd));

  const loadIfNeeded = useCallback(() => {
    const state = elements.scroller?.getScrollerState();

    if (!state || !isPositioned.current) {
      return;
    }

    const { scrollTop, scrollHeight, offsetHeight } = state;
    const fromStart = scrollTop - (elements.topPlaceholder?.offsetHeight ?? 0);
    const fromEnd = scrollHeight - offsetHeight - scrollTop - (elements.bottomPlaceholder?.offsetHeight ?? 0);

    if (fromStart < LOAD_DISTANCE) {
      loader.loadOlder();
    }

    if (fromEnd < LOAD_DISTANCE) {
      loader.loadNewer();
    }
  }, [elements, loader]);

  const restore = useCallback(() => {
    if (isPositioned.current) {
      keeper.restore();
    } else {
      elements.scroller?.scrollTo({ to: Number.MAX_SAFE_INTEGER });
    }
  }, [keeper, elements]);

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

      keeper.scrollToElement({
        element,
        align: isExact ? 'middle' : 'top',
        padding: isExact ? JUMP_PADDING : NEW_MESSAGES_BAR,
        isAnimated: isPositioned.current && !wasRequested && !reducedMotion.enabled,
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
    const viewed = getViewedMessage(channelId, keeper.getAnchors());

    if (jump && jump.key !== handledJump.current) {
      requestedJump.current = jump.key;
      loader.loadAround(jump.messageId);
    } else if (viewed) {
      // After a reconnect, there can be a gap between what's in view and the newest messages.
      loader.loadAround(viewed.messageId);
    } else {
      loader.loadLatest();
    }
  };

  // After every render, since each one can change the height.
  useLayoutEffect(() => {
    const { isLoaded, isLoading, hasFailed, hasMoreAfter } = history;

    keeper.setHasMoreAfter(hasMoreAfter);

    if (isGoingToEnd.current && isLoaded && !isLoading) {
      if (!hasMoreAfter) {
        isGoingToEnd.current = false;
        keeper.scrollToEnd();
      } else if (!hasFailed) {
        loader.loadLatest();
      }
    } else if (jump && jump.key !== handledJump.current && goToJump(jump)) {
      handledJump.current = jump.key;
      isPositioned.current = true;
    } else if (!isPositioned.current && isLoaded && !(jump && jump.key !== handledJump.current)) {
      isPositioned.current = true;
      goToStart();
    } else {
      restore();
    }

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

  useLayoutEffect(
    () => () => savePosition(channelId, getViewedMessage(channelId, keeper.getAnchors())),
    [keeper, channelId],
  );

  const onScroll = useCallback(() => {
    if (isPositioned.current) {
      keeper.handleScroll();
    }

    loadIfNeeded();
  }, [keeper, loadIfNeeded]);

  /** To the newest message, also when it isn't loaded. */
  const goToEnd = useCallback(
    (isAnimated: boolean) => {
      if (client.stores.messages.getState().histories[channelId]?.hasMoreAfter) {
        isGoingToEnd.current = true;
        loader.loadLatest();
      } else {
        keeper.scrollToEnd(isAnimated && !reducedMotion.enabled);
      }
    },
    [keeper, loader, channelId, reducedMotion.enabled],
  );

  // What the user sends is always in view.
  useEffect(() => {
    return client.subscribe('MESSAGE_SEND_START', ({ channel_id: id }) => {
      if (id === channelId) {
        isGoingToEnd.current = true;
      }
    });
  }, [channelId]);

  return { isAtEnd, goToEnd, onScroll, attach };
};
