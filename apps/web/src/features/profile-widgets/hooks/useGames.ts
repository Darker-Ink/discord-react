import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Gets games by their ids. They are undefined until they're there, and null when they don't exist. */
export const useGames = (gameIds: string[]) => {
  const games = useClientStore('games', (state) => gameIds.map((id) => state.games[id]));
  const key = gameIds.join();

  useEffect(() => {
    void client.games.load(key ? key.split(',') : []);
  }, [key]);

  return games.map((game) => (game?.error ? null : game?.value));
};
