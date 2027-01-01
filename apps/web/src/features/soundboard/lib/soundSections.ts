import type { Guild, SoundboardSound } from '@discord/core';

/** What's in the picker, or the button to add a sound to the server. */
export type SoundItem = { type: 'sound'; sound: SoundboardSound } | { type: 'add'; guild: Guild };

export type SoundSection = { key: string; items: SoundItem[] } & (
  { type: 'favorites' | 'frequent' | 'defaults' | 'search' } | { type: 'guild' | 'top'; guild: Guild }
);

export const toItems = (sounds: SoundboardSound[]): SoundItem[] => sounds.map((sound) => ({ type: 'sound', sound }));

/** Oldest first, with the ones that the server lost after the others. */
export const sortSounds = (sounds: SoundboardSound[]) =>
  sounds.toSorted(
    (a, b) =>
      Number(b.available) - Number(a.available) ||
      a.sound_id.length - b.sound_id.length ||
      (a.sound_id < b.sound_id ? -1 : 1),
  );

/** The sounds with these ids, in the same order. */
export const pickSounds = (sounds: SoundboardSound[], ids: string[]) => {
  const byId = new Map(sounds.map((sound) => [sound.sound_id, sound]));

  return ids.flatMap((id) => byId.get(id) ?? []);
};
