import { ClientGuildFeature, hasGuildFeature, type Channel } from '@discord/core';
import { client } from '@/shared/lib/client';
import { getGuild } from '@/shared/lib/guildData';

/** What the guide for new members needs the channel for. It can't go or become private then. */
export const findGuideUse = async ({ id, guild_id: guildId }: Channel) => {
  const guild = getGuild(guildId);

  if (!guild || !hasGuildFeature(guild, ClientGuildFeature.GuildServerGuide)) {
    return null;
  }

  const guide = await client.onboarding.loadServerGuide(guild.id);

  if (guide?.new_member_actions?.some(({ channel_id: used }) => used === id)) {
    return 'todo';
  }

  return guide?.resource_channels?.some(({ channel_id: used }) => used === id) ? 'resource' : null;
};
