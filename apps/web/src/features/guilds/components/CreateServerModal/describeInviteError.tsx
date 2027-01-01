import { intl, t, type PlainMessage } from '@discord/i18n';
import type { ReactNode } from 'react';
import { HelpArticle, ErrorCode, APIError } from '@discord/core';
import { UserError } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';

const MESSAGES: Partial<Record<number, PlainMessage>> = {
  [ErrorCode.TooManyGuilds]: t.TOO_MANY_USER_GUILDS_DESCRIPTION,
  [ErrorCode.GuildFull]: t.MAX_GUILD_MEMBERS_REACHED_ERROR,
  [ErrorCode.UnavailableInCountry]: t.INVALID_COUNTRY_CODE,
  [ErrorCode.CannotFriendSelf]: t.INVALID_CANNOT_FRIEND_SELF,
  [ErrorCode.UnderMinimumAge]: t.INVITE_ACCEPT_UNDER_MINIMUM_AGE_DESCRIPTION,
  [ErrorCode.AgeNotConfirmed]: t.INVITE_ACCEPT_AGE_GROUP_UNVERIFIED_DESCRIPTION,
};

/** What to show under the field when an invite doesn't work. */
export const describeInviteError = (error: unknown): ReactNode => {
  if (error instanceof UserError) {
    return error.message;
  }

  const code = error instanceof APIError ? error.code : 0;

  if (code === ErrorCode.InvitesPaused) {
    return intl.format(t.INVITES_DISABLED_MODAL_DESCRIPTION, { articleLink: helpArticle(HelpArticle.PausedInvites) });
  }

  return intl.string(MESSAGES[code] ?? t.INVITE_MODAL_ERROR_DEFAULT);
};
