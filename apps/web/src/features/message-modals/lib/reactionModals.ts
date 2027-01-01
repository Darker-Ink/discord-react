import { defineAlert, defineConfirm, defineModal } from '@/features/modals';
import type { MessageReference } from '@discord-react/core';
import { client } from '@/shared/lib/client';
import { runInBackground } from './runInBackground';

export const reactionModals = {
  reactions: defineModal(() =>
    import('@/features/message-modals/components/ReactionsModal').then((module) => module.ReactionsModal),
  ),

  removeAllReactions: defineConfirm(({ message }: { message: MessageReference }) => ({
    title: 'Remove All Reactions',
    subtitle: 'Are you sure you want to remove all reactions from this message?',
    size: 'sm',
    confirmText: 'Yes',
    cancelText: 'No',
    onConfirm: () => runInBackground(() => client.messages.removeAllReactions(message)),
  })),

  tooManyReactions: defineAlert(() => ({
    title: 'We appreciate the enthusiasm, but...',
    subtitle: 'Your reaction was not added because there are too many reactions on this message.',
    size: 'sm',
  })),

  /** For adding a super reaction with an emoji they already reacted with, or the other way around. */
  alreadyReacted: defineAlert(() => ({
    title: 'Oops!',
    subtitle:
      'You can’t react and super react with the same emoji. There’s a lot of emoji to choose from, so maybe try another one.',
    size: 'sm',
    buttonText: 'Got It',
  })),
};
