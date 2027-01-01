import type { Application } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

const RIOT_GAMES = '1443033465766281327';
const BATTLE_NET = '1356665549089800303';

/** Services that are connected through their app, from a page of their own. */
const APP_IDS = [RIOT_GAMES, BATTLE_NET];

const CONNECT_PAGES = new Map([[RIOT_GAMES, 'https://aes.sgp.pvp.net/providers/discord/link/v1?origin=Discord']]);

const store = createStore<{ apps: Application[] }>(() => ({ apps: [] }));

export const useConnectableApps = () => useStore(store, ({ apps }) => apps);

export const isConnectableApp = (applicationId: string) => APP_IDS.includes(applicationId);

export const getConnectPage = ({ id, connection_entrypoint_url: page }: Application) => CONNECT_PAGES.get(id) ?? page;

export const loadConnectableApps = async () => {
  if (store.getState().apps.length > 0) {
    return;
  }

  try {
    const apps = await client.applications.getMany(APP_IDS);

    store.setState({ apps: APP_IDS.flatMap((id) => apps.find((app) => app.id === id) ?? []) });
  } catch {
    // They just can't be added then.
  }
};
