import { Routes, SECOND } from '@core/constants';
import { isThread, keyById } from '@core/lib';
import { getMediaAuthorId, getMediaPlace, hasUncheckedMedia, isMediaLoading } from '@core/sensitiveMedia';
import { EMPTY_HISTORY, findMessage, isFriend } from '@core/stores';
import { applyUpdate } from '@core/stores/messages/applyUpdate';
import type { Message, MessageReference } from '@core/types';
import type { ActionContext } from './context';

/** It's shown after this, checked or not. */
const TIMEOUT = 3 * SECOND;

/** Everyone who has the channel open asks for a new message, so they don't all do it at once. */
const LONGEST_DELAY = 800;

const SMALL_THREAD = 50;

interface Waiting {
  message: Message;
  timer: ReturnType<typeof setTimeout>;
}

/** Asks Discord to check pictures and videos that the user may not want to see. It answers with updates of the messages. */
export const watchMediaScans = ({ rest, dispatcher, stores }: ActionContext) => {
  /** By message id. */
  const waiting = new Map<string, Waiting>();

  const getChannel = (id: string) => stores.channels.getState().channels[id];
  const getMessage = (channelId: string, id: string) => findMessage(stores.messages.getState().histories[channelId], id);

  const isOpen = (channelId: string) => stores.views.getState().openIds.includes(channelId);

  const isUnchecked = (message: Message) => {
    const { currentVersion, overdue } = stores.mediaScans.getState();

    const place = getMediaPlace(getChannel(message.channel_id), getMediaAuthorId(message, getMessage), {
      userId: stores.currentUser.getState().user?.id,
      isFriend: (userId) => isFriend(stores.relationships.getState(), userId),
    });

    return (
      place !== null &&
      !overdue[message.id] &&
      hasUncheckedMedia(message, stores.hiddenMedia.getState()[place], currentVersion)
    );
  };

  const stopWaiting = (id: string) => {
    clearTimeout(waiting.get(id)?.timer);
    waiting.delete(id);
  };

  const wait = (message: Message) => {
    const timer = setTimeout(() => {
      waiting.delete(message.id);
      dispatcher.dispatch('MEDIA_SCAN_TIMEOUT', { messageId: message.id });
    }, TIMEOUT);

    waiting.set(message.id, { message, timer });
  };

  const ask = (messages: MessageReference[]) => {
    const [first] = messages;

    if (!first) {
      return;
    }

    const isOneChannel = messages.every((message) => message.channel_id === first.channel_id);

    const request = isOneChannel
      ? rest.patch(Routes.messages.scanMedia(first.channel_id), { body: { message_ids: messages.map(({ id }) => id) } })
      : rest.patch(Routes.messages.scanAllMedia, {
          body: { messages: messages.map(({ id, channel_id }) => ({ channel_id, message_id: id })) },
        });

    // Then they're shown after the timeout.
    request.catch(() => {});
  };

  const scan = (messages: Message[], delay = 0) => {
    const replied = messages.flatMap(({ referenced_message: message }) => message ?? []);

    const unchecked = Object.values(keyById([...messages, ...replied])).filter((message) => {
      return !waiting.has(message.id) && !message.sendState && !isMediaLoading(message) && isUnchecked(message);
    });

    if (unchecked.length === 0) {
      return;
    }

    unchecked.forEach(wait);

    if (delay === 0) {
      ask(unchecked);
    } else {
      setTimeout(() => ask(unchecked.filter(({ id }) => waiting.has(id))), delay);
    }
  };

  const scanChannel = (channelId: string) => {
    const { messages } = stores.messages.getState().histories[channelId] ?? EMPTY_HISTORY;

    scan(messages);
  };

  /** Nobody else may be there to ask in a DM or a small thread. */
  const getDelay = (channelId: string) => {
    const channel = getChannel(channelId);
    const isSmall = !channel?.guild_id || (isThread(channel) && (channel.member_count ?? SMALL_THREAD) < SMALL_THREAD);

    return isSmall ? 0 : Math.random() * LONGEST_DELAY;
  };

  dispatcher.subscribe('MESSAGES_LOADED', ({ channelId, messages }) => {
    if (isOpen(channelId)) {
      scan(messages);
    }
  });

  dispatcher.subscribe('CHANNEL_OPEN', ({ channelId }) => scanChannel(channelId));
  stores.hiddenMedia.subscribe(() => stores.views.getState().openIds.forEach(scanChannel));

  dispatcher.subscribe('SEARCH_LOADED', ({ page }) => scan(page.messages));
  dispatcher.subscribe('PINS_LOADED', ({ pins }) => scan(pins.map(({ message }) => message)));

  dispatcher.subscribe('MESSAGE_PREVIEWS_LOADED', ({ first = {} }) => {
    scan(Object.values(first).filter((message) => message !== null));
  });

  dispatcher.subscribe('MESSAGE_CREATE', (message) => {
    if (isOpen(message.channel_id)) {
      scan([message], getDelay(message.channel_id));
    }
  });

  dispatcher.subscribe('MESSAGE_UPDATE', (update) => {
    const known = waiting.get(update.id);

    if (known && !isUnchecked(applyUpdate(known.message, update))) {
      stopWaiting(update.id);
    }

    const message = isOpen(update.channel_id) && getMessage(update.channel_id, update.id);

    if (message) {
      scan([message]);
    }
  });

  dispatcher.subscribe('LOGOUT', () => [...waiting.keys()].forEach(stopWaiting));
};
