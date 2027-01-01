import { intl, t } from '@discord/i18n';
import type { APIUser } from 'discord-mana';
import { defineAlert, defineConfirm } from '@/features/modals';

interface AuthorProps {
  author: Pick<APIUser, 'username'>;
}

/** For jumping to a message by someone they don't want to see. */
export const jumpModals = {
  jumpToBlocked: defineAlert(({ author }: AuthorProps) => ({
    title: intl.string(t.UNBLOCK_TO_JUMP_TITLE),
    subtitle: intl.formatToPlainString(t.UNBLOCK_TO_JUMP_BODY, { name: author.username }),
    size: 'sm',
  })),

  jumpToIgnored: defineAlert(({ author }: AuthorProps) => ({
    title: intl.string(t.UNIGNORE_TO_JUMP_TITLE),
    subtitle: intl.formatToPlainString(t.UNIGNORE_TO_JUMP_BODY, { name: author.username }),
    size: 'sm',
  })),

  /** In DMs, and in servers where they can time out members. */
  jumpToSpammer: defineConfirm(({ author, onJump }: AuthorProps & { onJump: () => void }) => ({
    title: intl.string(t.ARE_YOU_SURE_PROMPT),
    subtitle: intl.formatToPlainString(t.JUMP_REJECTED_SPAM_MODERATOR_BODY, { name: author.username }),
    size: 'sm',
    confirmText: intl.string(t.JUMP_TO_MESSAGE),
    variant: 'primary',
    onConfirm: onJump,
  })),

  /** Everywhere else, where spammers' messages stay hidden. */
  hiddenSpammer: defineAlert(({ author }: AuthorProps) => ({
    title: intl.string(t.JUMP_REJECTED_SPAM_TITLE),
    subtitle: intl.formatToPlainString(t.JUMP_REJECTED_SPAM_BODY, { name: author.username }),
    size: 'sm',
  })),
};
