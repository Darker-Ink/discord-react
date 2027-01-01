import { getStickerLock, isPrivateChannel, Permissions, type Channel, type Sticker } from '@discord/core';
import { useCallback } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Tells why the user can't send a sticker in a channel. Null when they can. */
export const useStickerLock = (channel: Channel) => {
  const user = useCurrentUser() ?? null;
  const guilds = useClientStore('guilds', (state) => state.guilds);
  const permissions = usePermissions(channel.id);
  const canUseExternal = isPrivateChannel(channel) || permissions.can(Permissions.UseExternalStickers);
  const guildId = channel.guild_id ?? null;

  return useCallback(
    (sticker: Sticker) => {
      return getStickerLock(sticker, (sticker.guild_id ?? '') in guilds, { guildId, user, canUseExternal });
    },
    [guilds, guildId, user, canUseExternal],
  );
};
