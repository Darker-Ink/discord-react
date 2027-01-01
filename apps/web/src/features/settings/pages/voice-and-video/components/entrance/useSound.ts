import { DEFAULT_SOUNDS, type EntranceSound } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** `isLoaded` says that it would be known by now if it was still there. */
export const useSound = (entrance: EntranceSound | null) => {
  const sounds = useClientStore('sounds', (state) => state.sounds);
  const guildIds = useClientStore('guilds', ({ guilds }) => Object.keys(guilds));
  const isLoaded = [DEFAULT_SOUNDS, ...guildIds].every((id) => id in sounds);

  // Discord's own include the ones for Nitro, which aren't in the same list.
  const premium = useClientStore('sounds', ({ catalog }) => catalog.value?.premium_sounds ?? []);
  const known = [...(sounds[entrance?.guildId ?? ''] ?? []), ...(entrance?.guildId === DEFAULT_SOUNDS ? premium : [])];

  return { sound: known.find((sound) => sound.sound_id === entrance?.soundId) ?? null, isLoaded };
};
