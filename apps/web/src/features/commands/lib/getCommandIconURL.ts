import type { APIApplicationCommandApplication } from 'discord-mana';
import { getAvatarURL, getMemberAvatar } from '@/shared/lib/avatars';
import { getAppIconURL } from '@/shared/lib/cdn';

/** The picture of an app's bot comes first, but never the default one. */
export const getCommandIconURL = (
  application: APIApplicationCommandApplication,
  guildId: string | undefined,
  size: number,
) => {
  const bot = application.bot as Parameters<typeof getAvatarURL>[0] | null | undefined;
  const hasAvatar = bot && (bot.avatar || getMemberAvatar(bot.id, guildId));

  return hasAvatar ? getAvatarURL(bot, guildId, { size }) : getAppIconURL(application, size);
};
