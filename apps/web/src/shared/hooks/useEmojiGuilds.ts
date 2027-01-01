import {
  getEmojiLock,
  isHiddenEmojiLock,
  isPrivateChannel,
  Permissions,
  type Channel,
  type Guild,
} from '@discord/core';
import type { EmojiPickerGuild } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { getBadgeGuild } from '@/shared/lib/getBadgeGuild';

/** The servers with their custom emojis for a message in the channel, or without one, for a status. */
export const useEmojiGuilds = (channel?: Channel): EmojiPickerGuild[] => {
  const user = useCurrentUser();
  const userId = user?.id ?? '';
  const guilds = useClientStore('guilds', (state): Guild[] => Object.values(state.guilds));
  const usableEmojis = useClientStore('expressions', (state) => state.usableEmojis);
  const members = useClientStore('members', (state) => guilds.map(({ id }) => state.members[id]?.[userId]));

  const permissions = usePermissions(channel?.id);
  const canUseExternal = !channel || isPrivateChannel(channel) || permissions.can(Permissions.UseExternalEmojis);
  const use = channel ? 'message' : 'status';
  const guildId = channel?.guild_id ?? null;

  return useMemo(() => {
    return guilds.map((guild, index) => {
      const { id, name, icon } = guild;
      const place = { guildId, user, member: members[index], canUseExternal, use } as const;

      return {
        id,
        name,
        icon,

        badge: getBadgeGuild(guild),

        emojis: (usableEmojis[id] ?? []).flatMap((emoji) => {
          const lock = getEmojiLock(emoji, id, place);

          if (isHiddenEmojiLock(lock)) {
            return [];
          }

          return {
            id: emoji.id,
            name: emoji.name,
            animated: emoji.animated,
            available: lock !== 'unavailable',
            isNitroLocked: lock === 'nitro',
          };
        }),
      };
    });
  }, [guilds, usableEmojis, members, user, guildId, canUseExternal, use]);
};
