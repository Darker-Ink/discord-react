import type { StoreApi } from 'zustand/vanilla';
import { MessageType, ReadStateType } from '@core/constants';
import type { AppDispatcher, ChannelLatest } from '@core/events';
import type { ArrivedChannel, RawChannel } from '@core/gateway/normalize';
import { isForum, isLocalMessage, isNewer } from '@core/lib';
import type { ChannelsState } from '@core/stores/channels';
import { createEventStore } from '@core/stores/createEventStore';
import type { CurrentUserState } from '@core/stores/currentUser';
import type { MessagesState } from '@core/stores/messages';
import type { ViewsState } from '@core/stores/views';
import type { GatewayReadState, Message, ReadState } from '@core/types';
import { setLowImportance, type MentionRules, type UnreadReader } from '@core/unreads';
import { createChangeTracker, type ReadStatesState } from './changeTracker';
import { countUnread } from './countUnread';

export { NO_READ_STATE, type ReadStatesState } from './changeTracker';

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  channels: StoreApi<ChannelsState>;
  messages: StoreApi<MessagesState>;
  views: StoreApi<ViewsState>;
}

interface Rules {
  unreads: UnreadReader;
  mentions: MentionRules;
}

/** What someone did isn't new to them, except for results of their own poll. */
const isOwnNews = ({ type }: Message) => type === MessageType.PollResult;

/** Discord uses 0 for channels that were never read. */
const toId = (id: string | number | null | undefined) => (Number(id ?? 0) === 0 ? null : String(id));

const fromGateway = (raw: GatewayReadState): Partial<ReadState> => ({
  lastReadId: toId(raw.last_message_id),
  lastReadPin: raw.last_pin_timestamp ?? null,
  mentionCount: raw.mention_count ?? 0,
  flags: raw.flags ?? null,
  lastViewed: raw.last_viewed ?? null,
  isSaved: true,
});

/** What's new in every channel. Discord doesn't send most changes, so every client counts for itself. */
export const createReadStatesStore = (
  dispatcher: AppDispatcher,
  { currentUser, channels, messages, views }: UsedStores,
  { unreads, mentions }: Rules,
): StoreApi<ReadStatesState> => {
  const { initialState, get, update, remove, clear, finish, finishAll } = createChangeTracker();

  const getChannel = (id: string | null | undefined) => channels.getState().channels[id ?? ''];
  const getViewerId = () => currentUser.getState().user?.id ?? '';
  const getHistory = (channelId: string) => messages.getState().histories[channelId];

  const setLatest = ({ id, last_message_id: latestId, last_pin_timestamp: latestPin }: ChannelLatest) => {
    update(id, { ...(latestId !== undefined && { latestId }), ...(latestPin !== undefined && { latestPin }) });
  };

  /** A new post makes its forum new. */
  const addToForum = ({ id, parent_id: parentId }: RawChannel) => {
    const parent = getChannel(parentId);

    if (parent && isForum(parent) && isNewer(id, get(parent.id).latestId)) {
      update(parent.id, { latestId: id });
    }
  };

  const addChannels = (added: ArrivedChannel[]) => {
    for (const channel of added) {
      setLatest({
        id: channel.id,
        last_message_id: channel.last_message_id ?? null,
        last_pin_timestamp: channel.last_pin_timestamp ?? null,
      });
    }
  };

  const addThreads = (threads: RawChannel[]) => {
    addChannels(threads);
    threads.forEach(addToForum);
  };

  /** For threads that come with other things, which can be older than what's known. */
  const addMissingThreads = (threads: RawChannel[]) => {
    addChannels(threads.filter(({ id }) => get(id).latestId === null));
  };

  const markRead = (channelId: string, messageId: string, { keepsMarker = false } = {}) => {
    const { markerId, flags } = get(channelId);

    update(channelId, {
      lastReadId: messageId,
      mentionCount: 0,
      unreadCount: 0,
      isEstimated: false,
      markerId: keepsMarker ? markerId : null,
      flags: setLowImportance(flags, false),
      isSaved: true,
    });
  };

  const recount = (channelId: string) => {
    const channel = getChannel(channelId);

    if (channel && unreads.hasNewMessages(channel, get(channelId))) {
      const lastReadId = unreads.getLastReadId(channel, get(channelId));

      update(channelId, { ...countUnread(getHistory(channelId), lastReadId, getViewerId()), markerId: lastReadId });
    }
  };

  /** The line for new messages is gone when the user comes back to a channel that they read. */
  const clearMarker = (channelId: string) => {
    const channel = getChannel(channelId);

    if (!channel || !unreads.hasNewMessages(channel, get(channelId))) {
      update(channelId, { markerId: null, isMarkerOld: false });
    }
  };

  const addMessage = (message: Message) => {
    const { channel_id: channelId, id } = message;
    const channel = getChannel(channelId);
    const known = get(channelId);

    // The rest was read on another device before it arrived here.
    if (isLocalMessage(message) || !isNewer(id, known.lastReadId)) {
      return;
    }

    // A passive update can be faster than the message.
    const isNew = isNewer(id, known.latestId);
    const wasUnread = channel !== undefined && unreads.hasNewMessages(channel, known);

    if (isNew) {
      update(channelId, { latestId: id });
    }

    if (message.author.id === getViewerId() && !isOwnNews(message)) {
      markRead(channelId, id);

      return;
    }

    if (unreads.isBeingRead(channelId, getHistory(channelId), known)) {
      markRead(channelId, id, { keepsMarker: true });

      return;
    }

    const isMarkerKept = known.markerId !== null && !known.isMarkerOld;
    const isOpen = views.getState().openIds.includes(channelId);
    const lastReadId = channel ? unreads.getLastReadId(channel, known) : known.lastReadId;

    update(channelId, {
      unreadCount: known.unreadCount + Number(isNew),
      ...(!(isMarkerKept && (wasUnread || isOpen)) && { markerId: lastReadId, isMarkerOld: false }),
    });

    const kind = mentions.getMentionKind(message);

    if (kind) {
      const isLow = kind === 'quiet' && known.mentionCount === 0;

      update(channelId, {
        mentionCount: known.mentionCount + 1,
        flags: kind === 'mention' || isLow ? setLowImportance(known.flags, isLow) : known.flags,
      });
    }
  };

  return createEventStore<ReadStatesState>({
    initialState,
    handlers: {
      READY: (state, { readStates, guilds, privateChannels }) => {
        clear();
        addChannels(privateChannels);

        for (const bundle of guilds) {
          addChannels(bundle.channels);
        }

        for (const raw of readStates) {
          if ((raw.read_state_type ?? ReadStateType.Channel) === ReadStateType.Channel) {
            update(raw.id, fromGateway(raw));
          }
        }

        for (const channelId of views.getState().openIds) {
          recount(channelId);
        }

        return finishAll(state);
      },

      READY_SUPPLEMENTAL: (state, { privateChannels }) => {
        addChannels(privateChannels);

        return finish(state);
      },

      GUILD_CREATE: (state, bundle) => {
        addChannels(bundle.channels);

        return finish(state);
      },

      CHANNEL_CREATE: (state, channel) => {
        addChannels([channel]);

        return finish(state);
      },

      // Only when it has them. A channel that the user just got access to brings them along.
      CHANNEL_UPDATE: (state, channel) => {
        setLatest(channel);

        return finish(state);
      },

      CHANNEL_SYNC: (state, { channels: synced }) => {
        synced.forEach(setLatest);

        return finish(state);
      },

      CHANNEL_DELETE: (state, { id }) => {
        remove(id);

        return finish(state);
      },

      THREAD_CREATE: (state, thread) => {
        const { id, parent_id: parentId, owner_id: ownerId, newly_created: isNew } = thread;
        const parent = getChannel(parentId);

        addThreads([thread]);

        if (isNew && ownerId === getViewerId()) {
          update(id, { isSaved: true });

          if (parent && isForum(parent)) {
            markRead(parent.id, id);
          }
        }

        return finish(state);
      },

      THREAD_LIST_SYNC: (state, { threads }) => {
        addThreads(threads);

        return finish(state);
      },

      THREADS_LOADED: (state, { threads }) => {
        addMissingThreads(threads);

        return finish(state);
      },

      THREAD_DELETE: (state, { id }) => {
        remove(id);

        return finish(state);
      },

      CHANNEL_UPDATE_PARTIAL: (state, latest) => {
        setLatest(latest);

        return finish(state);
      },

      CHANNEL_UNREAD_UPDATE: (state, { channel_unread_updates: updates }) => {
        updates.forEach(setLatest);

        return finish(state);
      },

      PASSIVE_UPDATE_V2: (state, { updated_channels: updates }) => {
        updates.forEach(setLatest);

        return finish(state);
      },

      FORUM_UNREADS: (state, { threads = [] }) => {
        for (const { thread_id: threadId, count } of threads) {
          if (count !== undefined) {
            update(threadId, { unreadCount: count, isEstimated: false });
          }
        }

        return finish(state);
      },

      CHANNEL_PINS_UPDATE: (state, { channel_id: channelId, last_pin_timestamp: latestPin = null }) => {
        update(channelId, { latestPin });

        return finish(state);
      },

      CHANNEL_PINS_ACK: (state, { channel_id: channelId, timestamp }) => {
        update(channelId, { lastReadPin: timestamp });

        return finish(state);
      },

      MESSAGES_LOADED: (state, { channelId, messages: loaded }) => {
        const { latestId } = get(channelId);

        addMissingThreads(loaded.flatMap(({ thread }) => (thread ? [thread as RawChannel] : [])));

        if (!latestId && loaded.length > 0) {
          update(channelId, { latestId: loaded.at(-1)!.id });
        }

        recount(channelId);

        return finish(state);
      },

      MESSAGE_CREATE: (state, message) => {
        addMessage(message);

        return finish(state);
      },

      MESSAGE_DELETE: (state, { channel_id: channelId }) => {
        recount(channelId);

        return finish(state);
      },

      MESSAGE_DELETE_BULK: (state, { channel_id: channelId }) => {
        recount(channelId);

        return finish(state);
      },

      MESSAGE_ACK: (state, ack) => {
        const { channel_id: channelId, message_id: messageId, manual, mention_count: mentionCount } = ack;
        const { lastReadId } = get(channelId);

        if ((ack.ack_type ?? ReadStateType.Channel) !== ReadStateType.Channel) {
          return state;
        }

        if (manual) {
          update(channelId, {
            lastReadId: messageId,
            mentionCount: mentionCount ?? 0,
            unreadCount: 0,
            markerId: null,
            isMarkerOld: false,
            isSaved: true,
          });

          recount(channelId);
        } else if (isNewer(messageId, lastReadId)) {
          // Another device can be behind. Going back only happens with "Mark Unread".
          markRead(channelId, messageId);
          recount(channelId);
        }

        update(channelId, {
          ...(ack.flags != null && { flags: ack.flags }),
          ...(ack.last_viewed != null && { lastViewed: ack.last_viewed }),
        });

        return finish(state);
      },

      CHANNELS_READ: (state, { reads }) => {
        for (const { channelId, messageId, lastViewed, keepsMarker } of reads) {
          markRead(channelId, messageId, { keepsMarker });
          update(channelId, { ...(lastViewed && { lastViewed }) });
        }

        return finish(state);
      },

      CHANNEL_OPEN: (state, { channelId }) => {
        const channel = getChannel(channelId);

        clearMarker(channelId);

        if (channel) {
          update(channelId, { lastReadIdOnOpen: unreads.getLastReadId(channel, get(channelId)) });
        }

        return finish(state);
      },

      CHANNEL_CLOSE: (state, { channelId }) => {
        clearMarker(channelId);

        return finish(state);
      },

      WINDOW_FOCUS_CHANGE: (state, { isFocused }) => {
        if (!isFocused) {
          for (const channelId of views.getState().openIds) {
            const channel = getChannel(channelId);
            const isRead = channel && !unreads.hasNewMessages(channel, get(channelId));

            if (isRead && get(channelId).markerId) {
              update(channelId, { isMarkerOld: true });
            }
          }
        }

        return finish(state);
      },

      READ_STATES_DELETE: (state, { channelIds }) => {
        for (const channelId of channelIds) {
          const { latestId, latestPin } = get(channelId);

          remove(channelId);

          if (getChannel(channelId)) {
            update(channelId, { latestId, latestPin });
          }
        }

        return finish(state);
      },

      LOGOUT: (state) => {
        clear();

        return finishAll(state);
      },
    },
  })(dispatcher);
};
