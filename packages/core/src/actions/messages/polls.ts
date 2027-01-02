import type { ActionContext } from '@core/actions/context';
import { Routes, VOTE_REACTION } from '@core/constants';
import { findMessage, toVoteEmoji } from '@core/stores';
import type { MessageReference, User } from '@core/types';

const createVoting = ({ rest, dispatcher, stores }: ActionContext) => {
  const getVotes = ({ channel_id: channelId, id }: MessageReference) => {
    const { poll } = findMessage(stores.messages.getState().histories[channelId], id) ?? {};

    return poll?.results?.answer_counts.filter((answer) => answer.me_voted).map((answer) => answer.id) ?? [];
  };

  /** Shows the user's votes before Discord confirms them. What it sends afterwards changes nothing then. */
  const show = (message: MessageReference, answerIds: number[]) => {
    const current = getVotes(message);

    const ids = {
      user_id: stores.currentUser.getState().user?.id ?? '',
      channel_id: message.channel_id,
      message_id: message.id,
    };

    for (const answerId of current.filter((id) => !answerIds.includes(id))) {
      dispatcher.dispatch('MESSAGE_POLL_VOTE_REMOVE', { ...ids, answer_id: answerId });
    }

    for (const answerId of answerIds.filter((id) => !current.includes(id))) {
      dispatcher.dispatch('MESSAGE_POLL_VOTE_ADD', { ...ids, answer_id: answerId });
    }
  };

  /** Takes the vote back when there are no answers. */
  return async (message: MessageReference, answerIds: number[]) => {
    const previous = getVotes(message);

    show(message, answerIds);

    try {
      await rest.put(Routes.messages.vote(message.channel_id, message.id), {
        body: { answer_ids: answerIds.map(String) },
      });
    } catch (error) {
      show(message, previous);

      throw error;
    }
  };
};

export const createPollActions = (context: ActionContext) => {
  const { rest, dispatcher } = context;

  return {
    vote: createVoting(context),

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
  };
};
