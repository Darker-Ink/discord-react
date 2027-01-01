import { isTextBased, isVocal, Permissions } from '@discord/core';
import { navigate } from 'wouter/use-browser-location';
import { canInGuild, getGuild, getGuildChannels } from '@/shared/lib/guildData';
import { getChannelPath } from '@/shared/lib/routes';

/** The first channel that the user can read. */
export const openDefaultChannel = (guildId: string) => {
  const guild = getGuild(guildId);

  const channel =
    guild &&
    getGuildChannels(guildId).find((candidate) => {
      return isTextBased(candidate) && !isVocal(candidate) && canInGuild(guild, Permissions.ViewChannel, candidate);
    });

  navigate(channel ? getChannelPath(guildId, channel.id) : getChannelPath(null));
};
