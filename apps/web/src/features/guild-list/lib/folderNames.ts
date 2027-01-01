import type { Guild } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import type { GuildFolder } from '@discord-react/core';

const MAX_LENGTH = 64;

/** The folder's own name, or as many of its servers as fit. */
export const getFolderName = ({ name, guildIds }: GuildFolder, guilds: Record<string, Guild>) => {
  if (name) {
    return name;
  }

  const names = guildIds.flatMap((id) => guilds[id]?.name ?? []);
  let space = MAX_LENGTH;

  const shown = names.filter((guildName, index) => {
    const isFitting = index === 0 || guildName.length < space;

    if (isFitting) {
      space -= guildName.length;
    }

    return isFitting;
  });

  const more = shown.length < names.length ? ', ...' : '';

  return shown.length > 0 ? `${shown.join(', ')}${more}` : intl.string(t.SERVER_FOLDER_PLACEHOLDER);
};
