import type { VoiceRegion } from '@discord/core';
import { useEffect, useState } from 'react';
import { client } from '@/shared/lib/client';

/** Where the voice channels of a server can be. Empty until they're loaded. */
export const useRegions = (guildId: string) => {
  const [regions, setRegions] = useState<VoiceRegion[]>([]);

  useEffect(() => {
    client.voice.getRegions(guildId).then(setRegions, () => undefined);
  }, [guildId]);

  return regions;
};
