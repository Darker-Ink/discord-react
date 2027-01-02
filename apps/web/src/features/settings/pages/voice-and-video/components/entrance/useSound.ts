import { DEFAULT_SOUNDS, type EntranceSound } from '@discord/core';
import { findEntranceSound } from '@/features/soundboard';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** `isLoaded` says that it would be known by now if it was still there. */
export const useSound = (entrance: EntranceSound | null) => {
  const sound = useClientStore('sounds', (state) => (entrance ? findEntranceSound(state, entrance) : null));
  const guildIds = useClientStore('guilds', ({ guilds }) => Object.keys(guilds));
  const isLoaded = useClientStore('sounds', ({ sounds }) => [DEFAULT_SOUNDS, ...guildIds].every((id) => id in sounds));

  return { sound, isLoaded };
};
