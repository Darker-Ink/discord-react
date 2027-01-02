import type { Message } from '@discord/core';
import { messageModals } from '@/features/message-modals';
import { errorMessage } from '@/features/modals';
import { client } from '@/shared/lib/client';

/** Votes in a poll, or takes the vote back without answers. False when that failed, so the answers stay selected. */
export const vote = async (message: Message, answerIds: number[]) => {
  try {
    await client.messages.vote(message, answerIds);

    return true;
  } catch (error) {
    void messageModals.voteFailed.open({ reason: errorMessage(error) });

    return false;
  }
};
