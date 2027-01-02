import { intl, t } from '@discord/i18n';
import { joinServer } from '@/features/discovery/lib/enterServer';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import type { MessageReference } from '@discord/core';
import { JOIN_SOURCES } from '@/features/previews/lib/sources';
import { client } from '@/shared/lib/client';

export const CREATE_POLL_KEY = 'create-poll';

/** What someone wanted to do who isn't in the server. */
export type PollAction = 'vote' | 'unvote' | 'votes';

const JOIN_TEXTS = {
  vote: { title: t.POLL_LURKING_VOTE_TITLE, subtitle: t.POLL_LURKING_VOTE_SUBTITLE },
  unvote: { title: t.POLL_LURKING_UNVOTE_TITLE, subtitle: t.POLL_LURKING_UNVOTE_SUBTITLE },
  votes: { title: t.POLL_LURKING_SEE_VOTES_TITLE, subtitle: t.POLL_LURKING_VOTE_SUBTITLE },
};

export const pollModals = {
  joinForPoll: defineConfirm(({ guildId, wanted }: { guildId: string; wanted: PollAction }) => ({
    title: intl.string(JOIN_TEXTS[wanted].title),
    subtitle: intl.string(JOIN_TEXTS[wanted].subtitle),
    confirmText: intl.string(t.LURKER_MODE_POPOUT_JOIN),
    cancelText: intl.string(t.LURKER_MODE_POPOUT_CANCEL),
    variant: 'primary',
    onConfirm: () => void joinServer(guildId, JOIN_SOURCES.poll),
  })),

  voteFailed: defineAlert(({ reason }: { reason: string }) => ({
    title: intl.string(t.GENERIC_ERROR_TITLE),
    subtitle: reason,
  })),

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
