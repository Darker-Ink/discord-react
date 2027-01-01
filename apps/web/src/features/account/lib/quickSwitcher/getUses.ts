import { rankUses } from '@discord/core';
import { client } from '@/shared/lib/client';

/** How often places were opened, by their id. */
export const getUses = () => {
  const ranked = rankUses(client.stores.userSettings.getState().frecency, 'place');

  return Object.fromEntries(ranked.map(({ key, frecency }) => [key, frecency]));
};
