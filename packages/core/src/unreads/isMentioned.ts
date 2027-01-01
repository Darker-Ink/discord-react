import type { GuildSettings, Member, Message } from '@core/types';

export interface Viewer {
  userId: string;
  member?: Member;

  /** Where @everyone and @here don't count, and where mentions of a role don't. */
  ignoresEveryone?: boolean;

  ignoresRoles?: boolean;
}

/** What a server's settings say about it. */
export const getIgnoredMentions = (settings: GuildSettings | undefined) => ({
  ignoresEveryone: settings?.suppress_everyone ?? false,
  ignoresRoles: settings?.suppress_roles ?? false,
});

/** Whether a message pings someone, unless it's in a way that they don't want to know about. */
export const isMentioned = (
  message: Message,
  { userId, member, ignoresEveryone = false, ignoresRoles = false }: Viewer,
) => {
  if (message.mentions.some(({ id }) => id === userId)) {
    return true;
  }

  if (message.mention_everyone && !ignoresEveryone) {
    return true;
  }

  return !ignoresRoles && message.mention_roles.some((id) => member?.roles.includes(id));
};
