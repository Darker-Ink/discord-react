import type { GameFriendsState } from '@discord/core';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** If anyone is in one of the lists, from Discord or from a game. */
export const useHasPeople = (lists: (keyof GameFriendsState)[]) => {
  const hasPeople = useClientStore('friends', (state) => lists.some((list) => state[list].length > 0));
  const hasGamePeople = useClientStore('gameFriends', (state) => lists.some((list) => state[list].length > 0));

  return hasPeople || hasGamePeople;
};
