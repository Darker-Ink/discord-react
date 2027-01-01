import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The server's own sounds. Undefined while they load. */
export const useGuildSounds = (guildId: string) => {
  const sounds = useClientStore('sounds', (state) => state.sounds[guildId]);
  const isLoading = useClientStore('sounds', ({ catalog }) => catalog.isLoading);

  useEffect(() => void client.expressions.loadSounds(), []);

  return isLoading ? undefined : sounds;
};
