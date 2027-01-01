import { defineConfirm, defineModal } from '@/features/modals';
import type { MessageReference } from '@discord-react/core';
import { client } from '@/shared/lib/client';

export const CREATE_POLL_KEY = 'create-poll';

export const pollModals = {
  createPoll: defineModal(
    () => import('@/features/message-modals/components/CreatePollModal').then((module) => module.CreatePollModal),
    { modalKey: CREATE_POLL_KEY },
  ),

  discardPoll: defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
    title: 'Are you sure?',
    subtitle: 'Are you sure you want to exit? Any changes made will be lost if you exit now.',
    confirmText: 'Exit',
    cancelText: 'Back to editing',
    onConfirm: onDiscard,
  })),

  endPoll: defineConfirm(({ message }: { message: MessageReference }) => ({
    title: 'End Poll Now?',
    subtitle: 'This will close the poll immediately and reveal the results.',
    confirmText: 'Okay',
    variant: 'primary',
    onConfirm: () => client.messages.endPoll(message),
  })),

  pollVotes: defineModal(() =>
    import('@/features/message-modals/components/PollVotesModal').then((module) => module.PollVotesModal),
  ),
};
