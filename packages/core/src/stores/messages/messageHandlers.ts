import { ChannelType } from '@core/constants';
import type { createChannelsStore } from '@core/stores/channels';
import type { EventHandlers } from '@core/stores/createEventStore';
import type { createCurrentUserStore } from '@core/stores/currentUser';
import type { Message } from '@core/types';
import { applyUpdate } from './applyUpdate';
import { applyVote } from './polls';
import { applyReaction, removeEmoji } from './reactions';

export interface MessageIds {
  channel_id: string;
  message_id: string;
}

export interface MessageHandlerStores {
  currentUser: ReturnType<typeof createCurrentUserStore>;
  channels: ReturnType<typeof createChannelsStore>;
}

/** Gives back the same state when the message isn't in it. */
type ChangeMessage<State> = (state: State, ids: MessageIds, update: (message: Message) => Message) => State;

/** Everything that changes one message, for each store that has some. */
export const createMessageHandlers = <State>(
  changeMessage: ChangeMessage<State>,
  { currentUser, channels }: MessageHandlerStores,
) => {
  const getViewerId = () => currentUser.getState().user?.id;

  const getReactionContext = (channelId: string) => ({
    viewerId: getViewerId(),
    isDirect: channels.getState().channels[channelId]?.type === ChannelType.DM,
  });

  return {
    MESSAGE_UPDATE: (state, update) => {
      return changeMessage(state, { channel_id: update.channel_id, message_id: update.id }, (message) => {
        return applyUpdate(message, update);
      });
    },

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
  } satisfies EventHandlers<State>;
};
