import { getEmojiSlots, Permissions, type Guild } from '@discord/core';
import type { EmojiServer } from '@/features/server-settings/components/emoji/EmojiEditor';
import { client } from '@/shared/lib/client';
import { canInGuild } from '@/shared/lib/guildData';

/** How many normal and animated emojis the server has, and how many more fit. */
export const countEmojis = (guild: Guild) => {
  const slots = getEmojiSlots(guild);
  const animated = guild.emojis.filter((emoji) => emoji.animated).length;
  const still = guild.emojis.length - animated;

  return { slots, free: Math.max(slots - still, 0), freeAnimated: Math.max(slots - animated, 0) };
};

/** Where the user can upload emojis. */
export const getEmojiServers = (): EmojiServer[] => {
  const guilds = Object.values(client.stores.guilds.getState().guilds);

  return guilds
    .filter((guild) => canInGuild(guild, Permissions.CreateGuildExpressions))
    .map((guild) => {
      const { free, freeAnimated } = countEmojis(guild);

      return { id: guild.id, name: guild.name, icon: guild.icon, freeSlots: free, freeAnimatedSlots: freeAnimated };
    });
};
