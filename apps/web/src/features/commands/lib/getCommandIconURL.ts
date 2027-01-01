import type { APIApplicationCommandApplication } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getAppIconURL } from '@/shared/lib/cdn';

/** Apps look like their bot. */
export const getCommandIconURL = (
  application: APIApplicationCommandApplication,
  guildId: string | undefined,
  size: number,
) => {
  return application.bot
    ? getAvatarURL(application.bot as Parameters<typeof getAvatarURL>[0], guildId, { size })
    : getAppIconURL(application, size);
};
