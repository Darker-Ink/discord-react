import type { PollVotePayload } from '@core/events';
import type { Message } from '@core/types';

const changeVote = (message: Message, answerId: number, amount: 1 | -1, isMe: boolean): Message => {
  const { poll } = message;

  if (!poll) {
    return message;
  }

  const counts = poll.results?.answer_counts ?? [];
  const current = counts.find(({ id }) => id === answerId) ?? { id: answerId, count: 0, me_voted: false };

  if (isMe && current.me_voted === amount > 0) {
    return message;
  }

  const changed = {
    ...current,
    count: Math.max(0, current.count + amount),
    me_voted: isMe ? amount > 0 : current.me_voted,
  };

  return {
    ...message,
    poll: {
      ...poll,
      results: {
        is_finalized: poll.results?.is_finalized ?? false,
        answer_counts: [...counts.filter(({ id }) => id !== answerId), changed],
      },
    },
  };
};

/** `amount` is 1 for a new vote and -1 when it's taken back. */
export const applyVote = (
  message: Message,
  { answer_id: answerId, user_id: userId }: Pick<PollVotePayload, 'answer_id' | 'user_id'>,
  amount: 1 | -1,
  viewerId: string | undefined,
) => changeVote(message, answerId, amount, userId === viewerId);

/** Updates to a message don't say what the user voted for, so that's kept. */
export const keepVotes = (updated: Message, { poll: previous }: Message): Message => {
  const { poll } = updated;

  if (!previous || !poll?.results || poll === previous) {
    return updated;
  }

  const mine = new Set(previous.results?.answer_counts.filter((answer) => answer.me_voted).map(({ id }) => id));
  const answerCounts = poll.results.answer_counts.map((answer) => ({ ...answer, me_voted: mine.has(answer.id) }));

  return { ...updated, poll: { ...poll, results: { ...poll.results, answer_counts: answerCounts } } };
};
