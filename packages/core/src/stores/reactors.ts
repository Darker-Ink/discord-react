import { ReactionType, VOTE_REACTION } from '@core/constants';
import type { PollVotePayload, ReactionEmoji, ReactionPayload } from '@core/events';
import { updateKey } from '@core/lib';
import { createEventStore } from './createEventStore';

export interface ReactorsState {
  /** By `getReactorsKey`, the ids of the people that were loaded. */
  reactors: Record<string, string[]>;
}

/** `type` is a `ReactionType`. */
export const getReactorsKey = (messageId: string, emoji: ReactionEmoji, type: number = ReactionType.Normal) => {
  return `${messageId}:${emoji.id ?? emoji.name}:${type}`;
};

/** Votes are like reactions with the answer's id as the emoji. */
export const toVoteEmoji = (answerId: number): ReactionEmoji => ({ id: String(answerId), name: '' });

export const getVotersKey = (messageId: string, answerId: number) => {
  return getReactorsKey(messageId, toVoteEmoji(answerId), VOTE_REACTION);
};

/** Nobody is added when nobody was loaded, because then it would look complete. */
const add = ({ reactors }: ReactorsState, key: string, userId: string) => ({
  reactors: updateKey(reactors, key, (ids) => (ids.includes(userId) ? ids : [...ids, userId])),
});

const remove = ({ reactors }: ReactorsState, key: string, userId: string) => ({
  reactors: updateKey(reactors, key, (ids) => ids.filter((id) => id !== userId)),
});

const toKey = ({ message_id: messageId, emoji, type, burst }: ReactionPayload) => {
  return getReactorsKey(messageId, emoji, type ?? (burst ? ReactionType.Super : ReactionType.Normal));
};

const toVoteKey = ({ message_id: messageId, answer_id: answerId }: PollVotePayload) => {
  return getVotersKey(messageId, answerId);
};

/** Who used each reaction, for the ones that were opened or hovered. */
export const createReactorsStore = createEventStore<ReactorsState>({
  initialState: { reactors: {} },
  handlers: {
    REACTORS_LOADED: ({ reactors }, { messageId, emoji, type, users }) => {
      const key = getReactorsKey(messageId, emoji, type);

      return {
        reactors: { ...reactors, [key]: [...new Set([...(reactors[key] ?? []), ...users.map(({ id }) => id)])] },
      };
    },

    MESSAGE_REACTION_ADD: (state, reaction) => add(state, toKey(reaction), reaction.user_id),
    MESSAGE_REACTION_REMOVE: (state, reaction) => remove(state, toKey(reaction), reaction.user_id),
    MESSAGE_POLL_VOTE_ADD: (state, vote) => add(state, toVoteKey(vote), vote.user_id),
    MESSAGE_POLL_VOTE_REMOVE: (state, vote) => remove(state, toVoteKey(vote), vote.user_id),

    READY: () => ({ reactors: {} }),
    LOGOUT: () => ({ reactors: {} }),
  },
});
