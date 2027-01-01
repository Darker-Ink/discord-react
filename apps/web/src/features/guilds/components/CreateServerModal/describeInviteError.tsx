import { intl, t, type PlainMessage } from '@discord-react/intl';
import type { ReactNode } from 'react';
import { APIError } from '@discord-react/core';
import { RESTJSONErrorCodes } from 'discord-api-types/v10';
import { UserError } from '@/features/modals';
import { helpArticle } from '@/shared/lib/helpArticle';

const UNDER_MINIMUM_AGE = 20024;
const AGE_GROUP_UNVERIFIED = 20086;
const INVITES_PAUSED = 40069;
const CANNOT_FRIEND_SELF = 50096;
const PAUSED_INVITES_ARTICLE = '8458903738647';

const MESSAGES: Partial<Record<number, PlainMessage>> = {
  [RESTJSONErrorCodes.MaximumNumberOfGuildsReached]: t.TOO_MANY_USER_GUILDS_DESCRIPTION,
  [RESTJSONErrorCodes.MaximumNumberOfServerMembersReached]: t.MAX_GUILD_MEMBERS_REACHED_ERROR,
  [RESTJSONErrorCodes.ServerNotAvailableInYourLocation]: t.INVALID_COUNTRY_CODE,
  [CANNOT_FRIEND_SELF]: t.INVALID_CANNOT_FRIEND_SELF,
  [UNDER_MINIMUM_AGE]: t.INVITE_ACCEPT_UNDER_MINIMUM_AGE_DESCRIPTION,
  [AGE_GROUP_UNVERIFIED]: t.INVITE_ACCEPT_AGE_GROUP_UNVERIFIED_DESCRIPTION,
};

/** What to show under the field when an invite doesn't work. */
export const describeInviteError = (error: unknown): ReactNode => {
  if (error instanceof UserError) {
    return error.message;
  }

  const code = error instanceof APIError ? error.code : 0;

  if (code === INVITES_PAUSED) {
    return intl.format(t.INVITES_DISABLED_MODAL_DESCRIPTION, { articleLink: helpArticle(PAUSED_INVITES_ARTICLE) });
  }

  return intl.string(MESSAGES[code] ?? t.INVITE_MODAL_ERROR_DEFAULT);
};
