import { useEffect, useState } from 'react';
import { ChannelType } from 'discord-api-types/v10';
import type { Channel, Guild } from '@discord/core';
import { isPublic } from '@/features/server-settings/pages/onboarding/lib/channelCoverage';
import { client } from '@/shared/lib/client';
import { getChannel } from '@/shared/lib/guildData';

const MAX_CHANNELS = 5;
const MAX_ANNOUNCEMENTS = 2;

/** They're only asked for once. */
const known = new Map<string, string[]>();

const pick = (guild: Guild, ids: string[]) => {
  const picked: Channel[] = [];
  let announcements = 0;

  for (const id of ids) {
    const channel = getChannel(id);

    if (!channel || id === guild.rules_channel_id || picked.length === MAX_CHANNELS) {
      continue;
    }

    if (channel.type === ChannelType.GuildAnnouncement) {
      announcements += 1;
    }

    if (channel.type !== ChannelType.GuildAnnouncement || announcements <= MAX_ANNOUNCEMENTS) {
      picked.push(channel);
    }
  }

  return picked.toSorted((a, b) => Number(isPublic(guild, b)) - Number(isPublic(guild, a)));
};

/** The channels that the members read most. It isn't asked for once new members get channels already. */
export const usePopularChannels = (guild: Guild, isEnabled: boolean) => {
  const [ids, setIds] = useState(() => known.get(guild.id) ?? []);

  useEffect(() => {
    if (isEnabled || known.has(guild.id)) {
      return;
    }

    client.guilds
      .getTopReadChannels(guild.id)
      .then((result) => {
        known.set(guild.id, result);
        setIds(result);
      })
      .catch(() => {});
  }, [guild.id, isEnabled]);

  return pick(guild, ids);
};
