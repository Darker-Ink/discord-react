import { getOpenGuildId } from '@/shared/lib/routes';
import { getLastGuildId } from '@/shared/lib/lastChannels';
import { getOrderedGuildIds } from '@/shared/lib/orderedGuilds';
import { openPlace } from './openPlace';

/** The direct messages are the first in the list. */
const getPlaces = () => [null, ...getOrderedGuildIds()];

/** Goes up or down the server list, and starts again at the end. */
export const stepServer = (step: number) => {
  const places = getPlaces();
  const index = places.indexOf(getOpenGuildId() ?? null) + step;

  openPlace(places[index] ?? places.at(index < 0 ? -1 : 0) ?? null);
};

/** Ctrl and 1 are the direct messages, 2 the first server and so on. */
export const jumpToServer = (number: number) => {
  const place = getPlaces()[number - 1];

  if (place === undefined) {
    return false;
  }

  openPlace(place);
};

/** From a server to the direct messages, and from there back to the server. */
export const togglePreviousPlace = () => {
  openPlace(getOpenGuildId() ? null : getLastGuildId());
};
