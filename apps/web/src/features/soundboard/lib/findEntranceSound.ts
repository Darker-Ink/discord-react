import { DEFAULT_SOUNDS, type EntranceSound, type SoundboardSound, type SoundsState } from '@discord/core';

/** Null when it isn't loaded or not there anymore. */
export const findEntranceSound = (
  { sounds, catalog }: SoundsState,
  { soundId, guildId }: EntranceSound,
): SoundboardSound | null => {
  // Discord's own include the ones for Nitro, which aren't in the same list.
  const premium = guildId === DEFAULT_SOUNDS ? (catalog.value?.premium_sounds ?? []) : [];

  return [...(sounds[guildId] ?? []), ...premium].find((sound) => sound.sound_id === soundId) ?? null;
};
