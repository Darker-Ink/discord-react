import type { GameActivity } from '@discord/core';
import { useEffect } from 'react';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

const HOUR = 3_600_000;

type TopGame = GameActivity & { game_application_id: string };

/** By server id. Asking again within the hour gives the same. */
const topGamesStore = createStore<Record<string, { games: TopGame[]; loadedAt: number }>>(() => ({}));

const load = async (guildId: string) => {
  const known = topGamesStore.getState()[guildId];

  if (!known || Date.now() - known.loadedAt > HOUR) {
    const games = await client.guilds.getTopGames(guildId).catch(() => []);

    topGamesStore.setState({ [guildId]: { games, loadedAt: Date.now() } });
  }
};

/** The ids of what the members play, the most played first. Undefined while it loads. */
export const useTopGames = (guildId: string) => {
  const games = useStore(topGamesStore, (state) => state[guildId]?.games);

  useEffect(() => void load(guildId), [guildId]);

  return games?.toSorted((a, b) => b.activity_score - a.activity_score).map(({ game_application_id: id }) => id);
};
