import type { Guild, OnboardingOption } from '@discord/core';
import { formatNameOf } from '@/shared/lib/channelNames';
import { client } from '@/shared/lib/client';
import { getChannel } from '@/shared/lib/guildData';

/** Two are named and the others are counted. */
export const getExtraCount = (names: string[]) => Math.max(names.length - 2, 0);

/** The names of what answers give to the user. Channels that stay hidden are left out. */
export const getRewards = (guild: Guild, options: OnboardingOption[]) => {
  const roleIds = new Set(options.flatMap((option) => option.role_ids));
  const channelIds = new Set(options.flatMap((option) => option.channel_ids));

  return {
    roles: [...roleIds].flatMap((id) => (guild.roles[id] ? `@${guild.roles[id].name}` : [])),

    channels: [...channelIds].flatMap((id) => {
      const channel = getChannel(id);

      return channel && client.permissions.canView(channel) ? formatNameOf(channel, channel.name ?? '') : [];
    }),
  };
};
