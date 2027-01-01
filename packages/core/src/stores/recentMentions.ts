import { ChannelType, MessageType } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { isLocalMessage } from '@core/lib';
import type { PermissionReader } from '@core/permissions';
import type { Message } from '@core/types';
import { isMentioned } from '@core/unreads';
import type { StoreApi } from 'zustand/vanilla';
import { createEventStore } from './createEventStore';
import { createMessageHandlers, type MessageHandlerStores, type MessageIds } from './messages/messageHandlers';
import { isBlockedOrIgnored, type RelationshipsState } from './relationships';

export interface MentionFilter {
  /** Only mentions in this server. Null for all of them. */
  guildId: string | null;

  /** Also mentions of @everyone and @here. */
  everyone: boolean;

  /** Also mentions of a role. */
  roles: boolean;
}

/** The messages that mentioned the user in the last days. */
export interface RecentMentionsState {
  /** Newest first. */
  messages: Message[];

  filter: MentionFilter;

  /** False when what's there is only what arrived since the client started. */
  isLoaded: boolean;

  isLoading: boolean;
  hasFailed: boolean;
  hasMore: boolean;
}

interface UsedStores extends MessageHandlerStores {
  relationships: StoreApi<RelationshipsState>;
}

const NOTHING: RecentMentionsState = {
  messages: [],
  filter: { guildId: null, everyone: true, roles: true },
  isLoaded: false,
  isLoading: false,
  hasFailed: false,
  hasMore: true,
};

const removeWhere = (state: RecentMentionsState, isRemoved: (message: Message) => boolean) => {
  const messages = state.messages.filter((message) => !isRemoved(message));

  return messages.length === state.messages.length ? state : { ...state, messages };
};

const change = (state: RecentMentionsState, { message_id: id }: MessageIds, update: (message: Message) => Message) => {
  return state.messages.some((message) => message.id === id)
    ? { ...state, messages: state.messages.map((message) => (message.id === id ? update(message) : message)) }
    : state;
};

export const createRecentMentionsStore = (
  dispatcher: AppDispatcher,
  stores: UsedStores,
  permissions: PermissionReader,
) => {
  const { channels, relationships } = stores;
  const isUnwanted = ({ author }: Message) => isBlockedOrIgnored(relationships.getState(), author.id);

  /** Discord decides that for the ones that are loaded. */
  const isListed = (message: Message, { guildId, everyone, roles }: MentionFilter) => {
    const channel = channels.getState().channels[message.channel_id];

    if (!channel || channel.type === ChannelType.DM || isLocalMessage(message) || isUnwanted(message)) {
      return false;
    }

    const { userId, member } = permissions.getViewer(channel.guild_id ?? '');
    const isOwn = message.author.id === userId && message.type !== MessageType.PollResult;

    return (
      !isOwn &&
      (guildId === null || guildId === channel.guild_id) &&
      isMentioned(message, { userId, member, ignoresEveryone: !everyone, ignoresRoles: !roles })
    );
  };

  const removeUnwanted = (state: RecentMentionsState) => removeWhere(state, isUnwanted);

  const removeUnknown = (state: RecentMentionsState) => {
    return removeWhere(state, ({ channel_id: channelId }) => !(channelId in channels.getState().channels));
  };

  /** With fewer allowed ones, the list only loses some. Otherwise it starts again. */
  const getKept = ({ messages, filter: from }: RecentMentionsState, to: MentionFilter) => {
    const isSame = from.guildId === to.guildId && from.everyone === to.everyone && from.roles === to.roles;

    if (isSame) {
      return messages;
    }

    const isNarrower =
      (to.guildId !== null && from.guildId !== to.guildId) ||
      (from.everyone && !to.everyone) ||
      (from.roles && !to.roles);

    return isNarrower ? messages.filter((message) => isListed(message, to)) : [];
  };

  return createEventStore<RecentMentionsState>({
    initialState: NOTHING,
    handlers: {
      READY: ({ filter }) => ({ ...NOTHING, filter }),

      MENTIONS_CHANGE: (state, { change: changes, messages = [], replaces = false }) => {
        // Until the answer is there, which has all of them.
        if (changes.filter) {
          return { ...state, ...changes, messages: getKept(state, changes.filter) };
        }

        const known = replaces ? [] : state.messages;
        const knownIds = new Set(known.map(({ id }) => id));

        return {
          ...state,
          ...changes,
          messages:
            messages.length > 0 || replaces ? [...known, ...messages.filter(({ id }) => !knownIds.has(id))] : known,
        };
      },

      MESSAGE_CREATE: (state, message) => {
        return isListed(message, state.filter) ? { messages: [message, ...state.messages] } : state;
      },

      ...createMessageHandlers(change, stores),

      RECENT_MENTION_DELETE: (state, { message_id: id }) => removeWhere(state, (message) => message.id === id),
      MESSAGE_DELETE: (state, { id }) => removeWhere(state, (message) => message.id === id),
      MESSAGE_DELETE_BULK: (state, { ids }) => removeWhere(state, (message) => ids.includes(message.id)),

      RELATIONSHIP_ADD: removeUnwanted,
      RELATIONSHIP_UPDATE: removeUnwanted,

      CHANNEL_DELETE: removeUnknown,
      GUILD_DELETE: (state, { unavailable }) => (unavailable ? state : removeUnknown(state)),

      LOGOUT: () => NOTHING,
    },
  })(dispatcher);
};
