import type { SoundboardSound } from '@core/types';
import { toSearchable } from './toSearchable';

/** Finds sounds by their name or emoji. Ones that start with the text come first. */
export const searchSounds = (sounds: SoundboardSound[], text: string): SoundboardSound[] => {
  const query = toSearchable(text);

  return sounds
    .map((sound) => ({ sound, name: toSearchable(sound.name) }))
    .filter(({ sound, name }) => name.includes(query) || sound.emoji_name === text)
    .sort((a, b) => Number(b.name.startsWith(query)) - Number(a.name.startsWith(query)) || (a.name < b.name ? -1 : 1))
    .map(({ sound }) => sound);
};
