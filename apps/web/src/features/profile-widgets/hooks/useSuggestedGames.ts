import { getSuggestedGameIds, type GameWidgetType } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { useGames } from './useGames';
import { useOwnWidgets } from './useOwnWidgets';

/** The ones after those that are shown, in case some have no cover. */
const SPARE_COUNT = 7;

/** Ids of games that the user may want in a widget. Ones without a cover are left out. */
export const useSuggestedGames = (type: GameWidgetType, count: number) => {
  const { widgets } = useOwnWidgets();
  const { value: suggestions, isLoading } = useClientStore('profileWidgets', (state) => state.suggestions);
  const games = useClientStore('games', (state) => state.games);

  const gameIds = getSuggestedGameIds(type, widgets, suggestions).filter((id) => {
    const game = games[id];

    return !game || (!game.error && (game.isLoading || Boolean(game.value?.media?.cover)));
  });

  useGames(gameIds.slice(0, count + SPARE_COUNT));
  useEffect(() => void client.profileWidgets.loadSuggestedGames(), []);

  return { gameIds: gameIds.slice(0, count), isLoading };
};
