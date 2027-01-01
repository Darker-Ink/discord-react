import { canUseEmoji, isPrivateChannel, Permissions, type Channel, type Guild } from '@discord/core';
import type { EmojiPickerGuild } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** The servers with custom emojis that can be sent in the channel, or without one, that can be in a status. */
export const useUsableEmojis = (channel?: Channel): EmojiPickerGuild[] => {
  const user = useCurrentUser();
  const userId = user?.id ?? '';
  const guilds = useClientStore('guilds', (state): Guild[] => Object.values(state.guilds));
  const members = useClientStore('members', (state) => guilds.map(({ id }) => state.members[id]?.[userId]));

  const permissions = usePermissions(channel?.id);
  const canUseExternal = !channel || isPrivateChannel(channel) || permissions.can(Permissions.UseExternalEmojis);
  const use = channel ? 'message' : 'status';
  const guildId = channel?.guild_id ?? null;

  return useMemo(() => {
    return guilds.map(({ id, name, icon, emojis }, index) => {
      const place = { guildId, user, member: members[index], canUseExternal, use } as const;

      return {
        id,
        name,
        icon,

        emojis: emojis.flatMap((emoji) => {
          return emoji.id && canUseEmoji(emoji, id, place)
            ? { id: emoji.id, name: emoji.name ?? '', animated: emoji.animated }
            : [];
        }),
      };
    });
  }, [guilds, members, user, guildId, canUseExternal, use]);
};
