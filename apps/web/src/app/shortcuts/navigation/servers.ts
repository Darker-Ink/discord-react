import { getOverride, hasFavoritesPage } from '@discord/core';
import { getChannelGroups } from '@/shared/lib/channelGroups';
import { client } from '@/shared/lib/client';
import { FAVORITES, getOpenGuildId, isFavoritesOpen } from '@/shared/lib/routes';
import { getLastGuildId } from '@/shared/lib/lastChannels';
import { getOrderedGuildIds } from '@/shared/lib/orderedGuilds';
import { openPlace } from './openPlace';

const hasFavorites = () => {
  return isFavoritesOpen() || hasFavoritesPage(client.stores.userSettings.getState().settings?.favorites);
};

/** The direct messages are the first in the list, with the favorites under them. */
const getPlaces = () => [null, ...(hasFavorites() ? [FAVORITES] : []), ...getOrderedGuildIds()];

const getOpenPlace = () => (isFavoritesOpen() ? FAVORITES : (getOpenGuildId() ?? null));

/** Goes up or down the server list, and starts again at the end. */
export const stepServer = (step: number) => {
  const places = getPlaces();
  const index = places.indexOf(getOpenPlace()) + step;

  openPlace(places[index] ?? places.at(index < 0 ? -1 : 0) ?? null);
};

/** Ctrl and 1 are the direct messages, 2 the first place under them and so on. */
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

/** Closes all categories of the server, or opens them when they're all closed. */
export const toggleCategories = () => {
  const guildId = getOpenGuildId();

  if (!guildId) {
    return;
  }

  const settings = client.stores.guildSettings.getState().settings[guildId];
  const ids = getChannelGroups(guildId).flatMap(({ category }) => (category ? [category.id] : []));
  const isAnyOpen = ids.some((id) => !getOverride(settings, id)?.collapsed);

  void client.guilds.setCategoriesCollapsed(guildId, ids, isAnyOpen);
};
