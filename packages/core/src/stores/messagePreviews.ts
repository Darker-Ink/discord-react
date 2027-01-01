import { ChannelType, MessageType } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import type { ArrivedChannel } from '@core/gateway/normalize';
import { isForum, isLocalMessage, isNewer, isThread, omit } from '@core/lib';
import type { Channel, Message } from '@core/types';
import { createEventStore } from './createEventStore';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';

type Messages = Record<string, Message | null>;

/** Single messages and counts for lists, of channels and posts that aren't open. */
export interface MessagePreviewsState {
  /** By thread id, without the message that the thread was made from. Discord stops counting at some point. */
  counts: Record<string, number>;

  /** What a post is about, by its id. Null when it was deleted, missing when it isn't loaded. */
  first: Messages;

  /** The newest message by channel id. Null when there's none, missing when nobody knows. */
  latest: Messages;
}

const MAX_COUNT = 100_000;

const NOTHING: MessagePreviewsState = { counts: {}, first: {}, latest: {} };

/** The first message of a thread in a text channel only points to the real one. */
const isStarter = ({ type }: Message) => type === MessageType.ThreadStarterMessage;

const getChanged = (messages: Messages, id: string, update: (message: Message) => Message): Messages => {
  const message = messages[id];
  const next = message && update(message);

  return next === message ? messages : { ...messages, [id]: next ?? null };
};

const addLatest = (state: MessagePreviewsState, messages: (Message | null | undefined)[]): MessagePreviewsState => {
  const added = messages.filter((message) => message != null && !isStarter(message)) as Message[];

  return added.length === 0
    ? state
    : {
        ...state,
        latest: { ...state.latest, ...Object.fromEntries(added.map((message) => [message.channel_id, message])) },
      };
};

const addThreads = (state: MessagePreviewsState, threads: ArrivedChannel[]): MessagePreviewsState => {
  const counted = threads.filter((thread) => isThread(thread) && thread.message_count !== undefined);

  const counts =
    counted.length === 0
      ? state.counts
      : { ...state.counts, ...Object.fromEntries(counted.map((thread) => [thread.id, thread.message_count!])) };

  return addLatest(
    { ...state, counts },
    threads.map((thread) => thread.most_recent_message),
  );
};

const forget = ({ counts, first, latest }: MessagePreviewsState, ids: string[]): MessagePreviewsState => ({
  counts: omit(counts, ...ids),
  first: omit(first, ...ids),
  latest: omit(latest, ...ids),
});

const removeMessages = (state: MessagePreviewsState, channelId: string, ids: string[]): MessagePreviewsState => {
  const { counts, first, latest } = state;
  const removed = ids.filter((id) => id !== channelId).length;
  const isLatestGone = ids.includes(latest[channelId]?.id ?? '');

  return {
    counts: channelId in counts ? { ...counts, [channelId]: Math.max(counts[channelId] - removed, 0) } : counts,
    first: ids.includes(channelId) && channelId in first ? { ...first, [channelId]: null } : first,
    latest: isLatestGone ? omit(latest, channelId) : latest,
  };
};

export const createMessagePreviewsStore = (dispatcher: AppDispatcher, stores: MessageHandlerStores) => {
  const getChannel = (id: string | null | undefined): Channel | undefined => {
    return stores.channels.getState().channels[id ?? ''];
  };

  const isPost = (channel: Channel) => {
    const parent = getChannel(channel.parent_id);

    return channel.type === ChannelType.PublicThread && parent !== undefined && isForum(parent);
  };

  const forgetUnknown = (state: MessagePreviewsState) => {
    const ids = [...Object.keys(state.counts), ...Object.keys(state.latest), ...Object.keys(state.first)];

    return forget(
      state,
      ids.filter((id) => !getChannel(id)),
    );
  };

  const change = (state: MessagePreviewsState, ids: MessageIds, update: (message: Message) => Message) => {
    const { channel_id: channelId, message_id: messageId } = ids;
    const { first, latest } = state;
    const updateSame = (message: Message) => (message.id === messageId ? update(message) : message);

    const next = {
      ...state,
      first: getChanged(first, channelId, updateSame),
      latest: getChanged(latest, channelId, updateSame),
    };

    return next.first === first && next.latest === latest ? state : next;
  };

  return createEventStore<MessagePreviewsState>({
    initialState: NOTHING,
    handlers: {
      // Anything can have happened to the messages since the last session.
      READY: (_state, { guilds }) => {
        return addThreads(
          NOTHING,
          guilds.flatMap(({ channels }) => channels),
        );
      },

      GUILD_CREATE: (state, { channels }) => addThreads(state, channels),

      THREAD_CREATE: (state, { newly_created: isNew, ...thread }) => {
        const next = addThreads(state, [thread]);

        return isNew && !(thread.id in next.counts) ? { ...next, counts: { ...next.counts, [thread.id]: 0 } } : next;
      },

      THREAD_UPDATE: (state, thread) => addThreads(state, [thread]),

      THREAD_LIST_SYNC: (state, { threads, most_recent_messages: messages = [] }) => {
        return addLatest(addThreads(state, threads), messages);
      },

      // They can be older than what's known.
      THREADS_LOADED: (state, { threads }) => {
        return addThreads(
          state,
          threads.filter(({ id }) => !(id in state.counts)),
        );
      },

      LAST_MESSAGES: (state, { messages }) => addLatest(state, messages),

      MESSAGE_PREVIEWS_LOADED: (state, { first, latest }) => ({
        first: { ...state.first, ...first },
        latest: { ...state.latest, ...latest },
      }),

      MESSAGES_LOADED: (state, { channelId, messages, hasMoreBefore, hasMoreAfter }) => {
        const channel = getChannel(channelId);
        const sent = messages.filter((message) => !isLocalMessage(message));

        const withThreads = addThreads(
          state,
          messages.flatMap(({ thread }) => (thread && !(thread.id in state.counts) ? [thread as ArrivedChannel] : [])),
        );

        if (!channel || !isThread(channel)) {
          return withThreads;
        }

        const withLatest = hasMoreAfter ? withThreads : addLatest(withThreads, [sent.at(-1)]);

        return !hasMoreBefore && isPost(channel)
          ? {
              ...withLatest,
              first: { ...withLatest.first, [channelId]: sent.find(({ id }) => id === channelId) ?? null },
            }
          : withLatest;
      },

      MESSAGE_CREATE: (state, message) => {
        const { channel_id: channelId, id } = message;
        const channel = getChannel(channelId);

        if (!channel || isLocalMessage(message) || isStarter(message)) {
          return state;
        }

        if (!isThread(channel)) {
          return channelId in state.latest ? addLatest(state, [message]) : state;
        }

        if (id === channelId) {
          return { first: { ...state.first, [id]: message } };
        }

        const known = state.latest[channelId];

        // Own messages come twice, as the answer to sending them and from the gateway.
        if (known?.id === id) {
          return addLatest(state, [message]);
        }

        const count = Math.min((state.counts[channelId] ?? 0) + 1, MAX_COUNT);
        const counted = { ...state, counts: { ...state.counts, [channelId]: count } };

        return known && !isNewer(id, known.id) ? counted : addLatest(counted, [message]);
      },

      MESSAGE_DELETE: (state, { channel_id: channelId, id }) => removeMessages(state, channelId, [id]),
      MESSAGE_DELETE_BULK: (state, { channel_id: channelId, ids }) => removeMessages(state, channelId, ids),

      ...createMessageHandlers(change, stores),

      CHANNEL_DELETE: forgetUnknown,
      THREAD_DELETE: forgetUnknown,
      GUILD_DELETE: forgetUnknown,

      LOGOUT: () => NOTHING,
    },
  })(dispatcher);
};
