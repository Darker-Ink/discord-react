import type { ActionContext } from '@core/actions/context';
import { Routes, VOTE_REACTION } from '@core/constants';
import { toVoteEmoji } from '@core/stores';
import type { MessageReference, User } from '@core/types';

export const createPollActions = ({ rest, dispatcher }: ActionContext) => ({
  /** Takes the vote back when there are no answers. The gateway updates the counts. */
  vote: ({ channel_id: channelId, id }: MessageReference, answerIds: number[]) => {
    return rest.put(Routes.messages.vote(channelId, id), { body: { answer_ids: answerIds } });
  },

  /** Closes the user's own poll early. */
  endPoll: ({ channel_id: channelId, id }: MessageReference) => rest.post(Routes.messages.endPoll(channelId, id)),

  /** Some of the people who voted for an answer. `after` is the id of the last one of the page before. */
  getVoters: async (
    { channel_id: channelId, id }: MessageReference,
    answerId: number,
    limit: number,
    after?: string,
  ) => {
    const { users } = await rest.get<{ users: User[] }>(Routes.messages.voters(channelId, id, answerId), {
      query: { limit, after },
    });

    dispatcher.dispatch('REACTORS_LOADED', {
      messageId: id,
      emoji: toVoteEmoji(answerId),
      type: VOTE_REACTION,
      users,
    });

    return users;
  },
});
