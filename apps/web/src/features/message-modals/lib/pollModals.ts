import { defineConfirm, defineModal } from '@/features/modals';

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

  pollVotes: defineModal(() =>
    import('@/features/message-modals/components/PollVotesModal').then((module) => module.PollVotesModal),
  ),
};
