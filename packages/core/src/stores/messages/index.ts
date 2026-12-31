import { ChannelType, MESSAGE_TYPES_WITH_REFERENCE, MessageFlags } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { omit } from '@core/lib';
import { canViewChannel } from '@core/permissions';
import type { BlockedByAutomod, Message } from '@core/types';
import type { createChannelsStore } from '@core/stores/channels';
import { createEventStore } from '@core/stores/createEventStore';
import type { createCurrentUserStore } from '@core/stores/currentUser';
import type { createGuildsStore } from '@core/stores/guilds';
import type { createMembersStore } from '@core/stores/members';
import { applyUpdate } from './applyUpdate';
import {
  addEphemeral,
  addLoaded,
  addNew,
  addUnsent,
  EMPTY_HISTORY,
  findMessage,
  removeMessages,
  showLoaded,
  updateMessage,
  updateReferences,
  type History,
} from './history';
import { applyVote } from './polls';
import { applyReaction, removeEmoji } from './reactions';

export { EMPTY_HISTORY, findMessage, showLoaded, type History } from './history';
export { isSameEmoji } from './reactions';

export interface MessagesState {
  /** By channel id. */
  histories: Record<string, History>;
}

interface UsedStores {
  currentUser: ReturnType<typeof createCurrentUserStore>;
  guilds: ReturnType<typeof createGuildsStore>;
  members: ReturnType<typeof createMembersStore>;
  channels: ReturnType<typeof createChannelsStore>;
}

interface MessageIds {
  channel_id: string;
  message_id: string;
}

const updateHistory = (state: MessagesState, channelId: string, update: (history: History) => History) => {
  const history = state.histories[channelId] ?? EMPTY_HISTORY;
  const next = update(history);

  return next === history ? state : { histories: { ...state.histories, [channelId]: next } };
};

/** For a channel whose messages were never loaded, there's nothing to change. */
const updateKnown = (state: MessagesState, channelId: string, update: (history: History) => History) => {
  return channelId in state.histories ? updateHistory(state, channelId, update) : state;
};

const changeMessage = (
  state: MessagesState,
  { channel_id: channelId, message_id: messageId }: MessageIds,
  update: (message: Message) => Message,
) => updateKnown(state, channelId, (history) => updateMessage(history, messageId, update));

/** Discord doesn't always send the message that a reply is for, but it's often loaded. */
const withReference = ({ histories }: MessagesState, message: Message): Message => {
  const { type, message_reference: reference, referenced_message: referenced } = message;

  if (referenced !== undefined || !reference?.message_id || !MESSAGE_TYPES_WITH_REFERENCE.has(type)) {
    return message;
  }

  const found = findMessage(histories[reference.channel_id], reference.message_id);

  return found ? { ...message, referenced_message: found } : message;
};

const remove = (state: MessagesState, channelId: string, ids: string[]) => {
  const update = (history: History) => removeMessages(history, new Set(ids));

  // Threads have the id of the message they were made from, and show it at their start.
  return [channelId, ...ids].reduce((next, id) => updateKnown(next, id, update), state);
};

const mapHistories = (state: MessagesState, update: (history: History, channelId: string) => History) => {
  const entries = Object.entries(state.histories).map(([id, history]) => [id, update(history, id)] as const);
  const hasChanged = entries.some(([id, history]) => history !== state.histories[id]);

  return hasChanged ? { histories: Object.fromEntries(entries) } : state;
};

/** What's shown stays visible until it's loaded again. */
const makeStale = (history: History): History => ({
  ...history,
  older: [],
  newer: [],
  ephemeral: [],
  arrived: [],
  isLoaded: false,
  isLoading: false,
});

const setBlocked = (message: Message, blocked: BlockedByAutomod | null): Message => ({
  ...message,
  blockedByAutomod: blocked ?? undefined,

  // Nobody else gets to see a message that was blocked.
  flags: blocked && !blocked.isEdit ? (message.flags ?? 0) | MessageFlags.Ephemeral : message.flags,
});

export const createMessagesStore = (
  dispatcher: AppDispatcher,
  { currentUser, guilds, members, channels }: UsedStores,
) => {
  const getViewerId = () => currentUser.getState().user?.id;

  const getReactionContext = (channelId: string) => ({
    viewerId: getViewerId(),
    isDirect: channels.getState().channels[channelId]?.type === ChannelType.DM,
  });

  const canView = (channelId: string) => {
    const known = channels.getState().channels;
    const thread = known[channelId];
    const guild = guilds.getState().guilds[thread?.guild_id ?? ''];
    const userId = getViewerId();

    if (!thread || !guild || !userId) {
      return true;
    }

    const channel = thread.permission_overwrites ? thread : (known[thread.parent_id ?? ''] ?? thread);

    return canViewChannel(guild, channel, members.getState().members[guild.id]?.[userId], userId);
  };

  /** Discord doesn't send the messages of channels that the user can't see, so there's a gap when they can again. */
  const checkAccess = (state: MessagesState, guildId: string | undefined) => {
    const known = channels.getState().channels;

    return mapHistories(state, (history, channelId) => {
      const isAffected = history.isLoaded && known[channelId]?.guild_id === guildId;

      return isAffected && !canView(channelId) ? makeStale(history) : history;
    });
  };

  /** Threads go with their channel, and channels with their server. */
  const removeUnknown = (state: MessagesState) => {
    const known = channels.getState().channels;
    const removedIds = Object.keys(state.histories).filter((id) => !(id in known));

    return removedIds.length > 0 ? { histories: omit(state.histories, ...removedIds) } : state;
  };

  return createEventStore<MessagesState>({
    initialState: { histories: {} },
    handlers: {
      // A new session can have missed messages. A resumed one gets them all.
      READY: (state) => mapHistories(state, makeStale),

      MESSAGES_LOAD_START: (state, { channelId }) => {
        return updateHistory(state, channelId, (history) => ({
          ...history,
          isLoading: true,
          hasFailed: false,
          arrived: [],
        }));
      },

      MESSAGES_LOAD_FAILED: (state, { channelId }) => {
        return updateHistory(state, channelId, (history) => ({
          ...history,
          isLoading: false,
          hasFailed: true,
          arrived: [],
        }));
      },

      MESSAGES_LOADED: (state, { channelId, ...loaded }) => {
        const messages = loaded.messages.map((message) => withReference(state, message));

        return updateHistory(state, channelId, (history) => addLoaded(history, { ...loaded, messages }));
      },

      MESSAGES_SHOW_LOADED: (state, { channelId, position, messageId }) => {
        return updateKnown(state, channelId, (history) => ({
          ...(showLoaded(history, position, messageId) ?? history),
          isLoading: false,
        }));
      },

      MESSAGES_CLEAR: (state, { channelId }) => {
        return updateKnown(state, channelId, (history) => ({
          ...makeStale(history),
          messages: history.messages.filter(({ sendState }) => sendState !== undefined),
        }));
      },

      MESSAGES_SCROLL: (state, { channelId, isAtBottom }) => {
        return updateKnown(state, channelId, (history) => {
          return history.isAtBottom === isAtBottom ? history : { ...history, isAtBottom };
        });
      },

      MESSAGE_CREATE: (state, message) => {
        return updateKnown(state, message.channel_id, (history) => {
          const isEphemeral = Boolean((message.flags ?? 0) & MessageFlags.Ephemeral);

          return addNew(isEphemeral ? addEphemeral(history, message) : history, withReference(state, message));
        });
      },

      MESSAGE_CREATE_LOCAL: (state, message) => {
        return updateHistory(state, message.channel_id, (history) => addNew(addEphemeral(history, message), message));
      },

      MESSAGE_SEND_START: (state, message) => {
        return updateHistory(state, message.channel_id, (history) => addUnsent(history, message));
      },

      MESSAGE_UPLOAD_PROGRESS: (state, { channelId, nonce, progress }) => {
        return changeMessage(state, { channel_id: channelId, message_id: nonce }, (message) => ({
          ...message,
          upload: message.upload && { ...message.upload, progress },
        }));
      },

      MESSAGE_SEND_FAILED: (state, { channelId, nonce, error }) => {
        return changeMessage(state, { channel_id: channelId, message_id: nonce }, (message) => ({
          ...message,
          sendState: 'failed',
          sendError: error,
        }));
      },

      MESSAGE_BLOCKED: (state, { channelId, messageId, blocked }) => {
        return changeMessage(state, { channel_id: channelId, message_id: messageId }, (message) => {
          return setBlocked(message, blocked);
        });
      },

      MESSAGE_UPDATE: (state, update) => {
        const apply = (message: Message) => applyUpdate(message, update);
        const updateReplies = (history: History) => updateReferences(history, update.id, apply);

        const next = updateKnown(state, update.channel_id, (history) => {
          return updateReplies(updateMessage(history, update.id, apply));
        });

        return updateKnown(next, update.id, updateReplies);
      },

      MESSAGE_DELETE: (state, { channel_id: channelId, id }) => remove(state, channelId, [id]),
      MESSAGE_DELETE_BULK: (state, { channel_id: channelId, ids }) => remove(state, channelId, ids),

      MESSAGE_REACTION_ADD: (state, reaction) => {
        const context = getReactionContext(reaction.channel_id);

        return changeMessage(state, reaction, (message) => applyReaction(message, reaction, 1, context));
      },

      MESSAGE_REACTION_REMOVE: (state, reaction) => {
        const context = getReactionContext(reaction.channel_id);

        return changeMessage(state, reaction, (message) => applyReaction(message, reaction, -1, context));
      },

      MESSAGE_REACTION_ADD_MANY: (state, { reactions, ...ids }) => {
        const context = getReactionContext(ids.channel_id);
        const added = reactions.flatMap(({ emoji, users }) => users.map((userId) => ({ emoji, user_id: userId })));

        return changeMessage(state, ids, (message) => {
          return added.reduce((updated, reaction) => applyReaction(updated, reaction, 1, context), message);
        });
      },

      MESSAGE_REACTION_REMOVE_ALL: (state, ids) => {
        return changeMessage(state, ids, (message) => ({ ...message, reactions: [] }));
      },

      MESSAGE_REACTION_REMOVE_EMOJI: (state, { emoji, ...ids }) => {
        return changeMessage(state, ids, (message) => removeEmoji(message, emoji));
      },

      MESSAGE_POLL_VOTE_ADD: (state, vote) => {
        return changeMessage(state, vote, (message) => applyVote(message, vote, 1, getViewerId()));
      },

      MESSAGE_POLL_VOTE_REMOVE: (state, vote) => {
        return changeMessage(state, vote, (message) => applyVote(message, vote, -1, getViewerId()));
      },

      MESSAGE_POLL_VOTE_ADD_MANY: (state, { votes, ...ids }) => {
        const added = votes.flatMap(({ answer_id: answerId, users }) => {
          return users.map((userId) => ({ answer_id: answerId, user_id: userId }));
        });

        return changeMessage(state, ids, (message) => {
          return added.reduce((updated, vote) => applyVote(updated, vote, 1, getViewerId()), message);
        });
      },

      CHANNEL_UPDATE: (state, { guild_id: guildId }) => checkAccess(state, guildId),
      GUILD_ROLE_UPDATE: (state, { guild_id: guildId }) => checkAccess(state, guildId),
      GUILD_ROLE_DELETE: (state, { guild_id: guildId }) => checkAccess(state, guildId),

      GUILD_MEMBER_UPDATE: (state, { guild_id: guildId, user }) => {
        return user.id === getViewerId() ? checkAccess(state, guildId) : state;
      },

      CHANNEL_DELETE: removeUnknown,
      THREAD_DELETE: removeUnknown,
      GUILD_DELETE: removeUnknown,

      LOGOUT: () => ({ histories: {} }),
    },
  })(dispatcher);
};
