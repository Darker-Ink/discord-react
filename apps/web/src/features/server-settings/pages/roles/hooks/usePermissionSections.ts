import { GuildFeature, hasGuildFeature, type Guild } from '@discord/core';
import { getDiscordPermissionSections, usePermissionsI18n } from 'discord-mana';

/** The permissions that roles of a server can have. */
export const usePermissionSections = (guild: Guild) => {
  const text = usePermissionsI18n();

  return getDiscordPermissionSections(
    {
      community: hasGuildFeature(guild, GuildFeature.Community),
      verified: hasGuildFeature(guild, GuildFeature.Verified),
    },
    text,
  );
};
