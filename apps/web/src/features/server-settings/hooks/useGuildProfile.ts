import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** What others see of a server. Undefined while it isn't known yet. */
export const useGuildProfile = (guildId: string) => {
  const profile = useClientStore('guildProfiles', ({ profiles }) => profiles[guildId]);

  useEffect(() => void client.joining.loadProfile(guildId), [guildId]);

  return profile;
};
