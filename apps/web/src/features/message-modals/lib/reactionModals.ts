import { intl, t } from '@discord/i18n';
import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import type { MessageReference } from '@discord/core';
import { client } from '@/shared/lib/client';
import { runInBackground } from './runInBackground';

export const reactionModals = {
  reactions: defineModal(() =>
    import('@/features/message-modals/components/ReactionsModal').then((module) => module.ReactionsModal),
  ),

  removeAllReactions: defineConfirm(({ message }: { message: MessageReference }) => ({
    title: intl.string(t.REMOVE_ALL_REACTIONS_CONFIRM_TITLE),
    subtitle: intl.string(t.REMOVE_ALL_REACTIONS_CONFIRM_BODY),
    size: 'sm',
    confirmText: intl.string(t.YES_TEXT),
    cancelText: intl.string(t.NO_TEXT),
    onConfirm: () => runInBackground(() => client.messages.removeAllReactions(message)),
  })),

  tooManyReactions: defineAlert(() => ({
    title: intl.string(t.TOO_MANY_REACTIONS_ALERT_HEADER),
    subtitle: intl.string(t.TOO_MANY_REACTIONS_ALERT_BODY),
    size: 'sm',
  })),

  /** For adding a super reaction with an emoji they already reacted with, or the other way around. */
  alreadyReacted: defineAlert(() => ({
    title: intl.string(t.EMOJI_PICKER_DOUBLE_REACTION_SUPER_ERROR_TITLE),
    subtitle: intl.string(t.EMOJI_PICKER_DOUBLE_REACTION_SUPER_ERROR_BODY),
    size: 'sm',
    buttonText: intl.string(t.GOT_IT),
  })),
};
