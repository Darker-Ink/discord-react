import type { AppDispatcher } from '@core/events';
import type { Message } from '@core/types';
import { createEventStore } from '@core/stores/createEventStore';
import type { createCurrentUserStore } from '@core/stores/currentUser';
import {
  addLoaded,
  addNew,
  EMPTY_HISTORY,
  removeMessages,
  updateMessage,
  updateReferences,
  type History,
} from './history';
import { applyVote, keepVotes } from './polls';
import { applyReaction, removeEmoji } from './reactions';

export { EMPTY_HISTORY, type History } from './history';

export interface MessagesState {
  /** By channel id. */
  histories: Record<string, History>;
}

const updateHistory = ({ histories }: MessagesState, channelId: string, update: (history: History) => History) => {
  const history = histories[channelId] ?? EMPTY_HISTORY;
  const next = update(history);

  return next === history ? {} : { histories: { ...histories, [channelId]: next } };
};

interface MessageIds {
  channel_id: string;
  message_id: string;
}

const changeMessage = (
  state: MessagesState,
  { channel_id: channelId, message_id: messageId }: MessageIds,
  update: (message: Message) => Message,
) => updateHistory(state, channelId, (history) => updateMessage(history, messageId, update));

export const createMessagesStore = (
  dispatcher: AppDispatcher,
  { currentUser }: { currentUser: ReturnType<typeof createCurrentUserStore> },
) => {
  const getViewerId = () => currentUser.getState().user?.id;

  return createEventStore<MessagesState>({
    initialState: { histories: {} },
    handlers: {
      // A new session can have missed messages. The old ones stay visible until they're loaded again.
      READY: ({ histories }) => ({
        histories: Object.fromEntries(
          Object.entries(histories).map(([channelId, history]) => [
            channelId,
            { ...history, isLoaded: false, isLoading: false },
          ]),
        ),
      }),

      MESSAGES_LOAD_START: (state, { channelId }) => {
        return updateHistory(state, channelId, (history) => ({ ...history, isLoading: true, hasFailed: false }));
      },

      MESSAGES_LOAD_FAILED: (state, { channelId }) => {
        return updateHistory(state, channelId, (history) => ({ ...history, isLoading: false, hasFailed: true }));
      },

      MESSAGES_LOADED: (state, { channelId, ...loaded }) => {
        return updateHistory(state, channelId, (history) => addLoaded(history, loaded));
      },

      MESSAGE_CREATE: (state, message) => {
        return updateHistory(state, message.channel_id, (history) => addNew(history, message));
      },

      MESSAGE_SEND_START: (state, message) => {
        return updateHistory(state, message.channel_id, (history) => addNew(history, message));
      },

      MESSAGE_UPLOAD_PROGRESS: (state, { channelId, nonce, progress }) => {
        return updateHistory(state, channelId, (history) => {
          return updateMessage(history, nonce, (message) => ({
            ...message,
            upload: message.upload && { ...message.upload, progress },
          }));
        });
      },

      MESSAGE_SEND_FAILED: (state, { channelId, nonce }) => {
        return updateHistory(state, channelId, (history) => {
          return updateMessage(history, nonce, (message) => ({ ...message, sendState: 'failed' }));
        });
      },

      MESSAGE_UPDATE: (state, update) => {
        // Reactions in here don't say which ones are the user's.
        const apply = (message: Message) => {
          return keepVotes({ ...message, ...update, reactions: message.reactions }, message);
        };

        return updateHistory(state, update.channel_id, (history) => {
          return updateReferences(updateMessage(history, update.id, apply), update.id, apply);
        });
      },

      MESSAGE_DELETE: (state, { channel_id: channelId, id }) => {
        return updateHistory(state, channelId, (history) => removeMessages(history, new Set([id])));
      },

      MESSAGE_DELETE_BULK: (state, { channel_id: channelId, ids }) => {
        return updateHistory(state, channelId, (history) => removeMessages(history, new Set(ids)));
      },

      MESSAGE_REACTION_ADD: (state, reaction) => {
        return changeMessage(state, reaction, (message) => applyReaction(message, reaction, 1, getViewerId()));
      },

      MESSAGE_REACTION_REMOVE: (state, reaction) => {
        return changeMessage(state, reaction, (message) => applyReaction(message, reaction, -1, getViewerId()));
      },

      MESSAGE_REACTION_ADD_MANY: (state, { reactions, ...ids }) => {
        const added = reactions.flatMap(({ emoji, users }) => users.map((userId) => ({ emoji, user_id: userId })));

        return changeMessage(state, ids, (message) => {
          return added.reduce((updated, reaction) => applyReaction(updated, reaction, 1, getViewerId()), message);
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

      LOGOUT: () => ({ histories: {} }),
    },
  })(dispatcher);
};
