import type { VoiceDevice } from '@discord/core';

const getPairs = (name: string) => {
  const letters = name.toLowerCase();

  return Array.from({ length: Math.max(letters.length - 1, 0) }, (_, index) => letters.slice(index, index + 2));
};

/** From 0 to 1, by how many pairs of letters they have in common. */
const getLikeness = (first: string, second: string) => {
  const pairs = getPairs(first);
  const left = getPairs(second);
  const total = pairs.length + left.length;

  const shared = pairs.filter((pair) => {
    const index = left.indexOf(pair);

    return index >= 0 && left.splice(index, 1).length > 0;
  });

  return total > 0 ? (2 * shared.length) / total : 0;
};

/** The microphone that most likely belongs to a capture card, by its name. */
export const findMicrophone = (camera: VoiceDevice, microphones: VoiceDevice[]) => {
  const likeness = microphones.map(({ name }) => getLikeness(camera.name, name));

  return microphones[likeness.indexOf(Math.max(...likeness))];
};
