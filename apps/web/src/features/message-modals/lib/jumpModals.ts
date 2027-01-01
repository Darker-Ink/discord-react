import type { APIUser } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';

interface AuthorProps {
  author: Pick<APIUser, 'username'>;
}

/** For jumping to a message by someone they don't want to see. */
export const jumpModals = {
  jumpToBlocked: defineAlert(({ author }: AuthorProps) => ({
    title: 'Soo... you blocked this person',
    subtitle: `You'll need to unblock ${author.username} before you can jump to their message.`,
    size: 'sm',
  })),

  jumpToIgnored: defineAlert(({ author }: AuthorProps) => ({
    title: 'Soo... you ignored this person',
    subtitle: `You'll need to unignore ${author.username} before you can jump to their message.`,
    size: 'sm',
  })),

  /** In DMs, and in servers where they can time out members. */
  jumpToSpammer: defineConfirm(({ author, onJump }: AuthorProps & { onJump: () => void }) => ({
    title: 'Are you sure?',
    subtitle: `${author.username} is likely a spammer. Are you sure you want to jump to their message?`,
    size: 'sm',
    confirmText: 'Jump to Message',
    variant: 'primary',
    onConfirm: onJump,
  })),

  /** Everywhere else, where spammers' messages stay hidden. */
  hiddenSpammer: defineAlert(({ author }: AuthorProps) => ({
    title: 'This person is likely a spammer',
    subtitle: `You cannot jump to ${author.username}'s message.`,
    size: 'sm',
  })),
};
