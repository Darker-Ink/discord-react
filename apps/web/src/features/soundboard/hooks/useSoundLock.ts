import { getSoundLock, Permissions, type Channel, type SoundboardSound } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';

/** Tells why the user can't play a sound in a channel. Null when they can. */
export const useSoundLock = (channel: Channel | null) => {
  const guildId = channel?.guild_id;
  const user = useClientStore('currentUser', (state) => state.user);
  const { can } = usePermissions(channel?.id);
  const canUseExternal = !guildId || can(Permissions.UseExternalSounds);

  return (sound: SoundboardSound) => getSoundLock(sound, { guildId: guildId ?? null, user, canUseExternal });
};
