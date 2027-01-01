import type { AuthorizeInfo, AuthorizeRequest } from '@discord/core';

/** What an app asks for, and what its link picked already. */
export interface AppRequest extends AuthorizeRequest {
  permissions?: string;
  guildId?: string;
  channelId?: string;

  /** Keeps the server that's picked. */
  isGuildFixed?: boolean;

  /** `none` skips the window for apps that have the same access already. */
  prompt?: string;
}

export type AuthorizeGuild = NonNullable<AuthorizeInfo['guilds']>[number];

export interface AuthorizeResult {
  /** Where Discord sends the user next. */
  location: string | undefined;

  application: AuthorizeInfo['application'];
  guild: AuthorizeGuild | undefined;
  isCanceled: boolean;
}
