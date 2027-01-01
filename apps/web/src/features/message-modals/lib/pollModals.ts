import { intl, t } from '@discord/i18n';
import { defineConfirm, defineModal } from '@/features/modals';
import type { MessageReference } from '@discord/core';
import { client } from '@/shared/lib/client';

export const CREATE_POLL_KEY = 'create-poll';

export const pollModals = {
  createPoll: defineModal(
    () => import('@/features/message-modals/components/CreatePollModal').then((module) => module.CreatePollModal),
    { modalKey: CREATE_POLL_KEY },
  ),

  discardPoll: defineConfirm(({ onDiscard }: { onDiscard: () => void }) => ({
    title: intl.string(t.CREATE_POLL_MODAL_WARNING_MODAL_TITLE),
    subtitle: intl.string(t.CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_BODY),
    confirmText: intl.string(t.CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_CTA_EXIT),
    cancelText: intl.string(t.CREATE_POLL_MODAL_WARNING_UNSAVED_CHANGES_BACK_TO_EDITING),

    // Both close at the same time.
    onConfirm: () => void onDiscard(),
  })),

  endPoll: defineConfirm(({ message }: { message: MessageReference }) => ({
    title: intl.string(t.POLL_END_EARLY_CONFIRMATION_TITLE),
    subtitle: intl.string(t.POLL_END_EARLY_CONFIRMATION_TEXT),
    confirmText: intl.string(t.OKAY),
    variant: 'primary',
    onConfirm: () => client.messages.endPoll(message),
  })),

  pollVotes: defineModal(() =>
    import('@/features/message-modals/components/PollVotesModal').then((module) => module.PollVotesModal),
  ),
};
