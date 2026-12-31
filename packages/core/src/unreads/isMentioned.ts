import type { GuildSettings, Member, Message } from '@core/types';

export interface Viewer {
  userId: string;
  member?: Member;
  settings?: GuildSettings;
}

/** Whether a message pings someone, with their settings for @everyone and roles. */
export const isMentioned = (message: Message, { userId, member, settings }: Viewer) => {
  if (message.mentions.some(({ id }) => id === userId)) {
    return true;
  }

  if (message.mention_everyone && !settings?.suppress_everyone) {
    return true;
  }

  return !settings?.suppress_roles && message.mention_roles.some((id) => member?.roles.includes(id));
};
