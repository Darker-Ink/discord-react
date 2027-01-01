import type { AppAuthorization } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';

interface AuthorizedAppsState {
  apps: AppAuthorization[];
  isLoaded: boolean;
}

const store = createStore<AuthorizedAppsState>(() => ({ apps: [], isLoaded: false }));

client.subscribe('LOGOUT', () => store.setState(store.getInitialState()));

/** An app can be authorized more than once. Only the last time counts. */
const keepNewest = (apps: AppAuthorization[]) => [...new Map(apps.map((app) => [app.application.id, app])).values()];

/** The apps the user gave access to their account. When it fails, it's as if there are none. */
export const loadAuthorizedApps = async () => {
  store.setState({ isLoaded: false });

  try {
    store.setState({ apps: keepNewest(await client.applications.getAuthorizations()), isLoaded: true });
  } catch {
    store.setState({ isLoaded: true });
  }
};

export const useAuthorizedApps = () => useStore(store);
