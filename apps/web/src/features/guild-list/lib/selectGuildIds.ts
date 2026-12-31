import type { GuildsState } from '@discord-react/core';

/** Also the ones that are down, so they keep their place. The server that was joined last is first. */
export const selectGuildIds = ({ guilds, unavailableIds }: GuildsState) => {
  const newest = Object.values(guilds).sort((a, b) => Date.parse(b.joined_at) - Date.parse(a.joined_at));

  return [...newest.map(({ id }) => id), ...unavailableIds];
};
