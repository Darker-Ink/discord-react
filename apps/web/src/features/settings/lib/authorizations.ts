import type { AppAuthorization } from '@discord/core';
import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { clearOnLogout } from '@/shared/lib/clearOnLogout';
import { client } from '@/shared/lib/client';

interface AuthorizationsState {
  /** One per app. */
  authorizations: AppAuthorization[];

  isLoaded: boolean;

  /** What the list of them is searched for. */
  query: string;
}

const store = createStore<AuthorizationsState>(() => ({ authorizations: [], isLoaded: false, query: '' }));

clearOnLogout(store);

export const useAuthorizations = () => useStore(store);

export const searchAuthorizations = (query: string) => store.setState({ query });

/** Without the apps that come with the one of their company. */
const pickNewest = (authorizations: AppAuthorization[]) => {
  const byApplication = new Map(authorizations.map((authorization) => [authorization.application.id, authorization]));

  return [...byApplication.values()].filter(({ application }) => !application.parent_id);
};

export const loadAuthorizations = async () => {
  store.setState({ isLoaded: false });

  const authorizations = await client.applications.getAuthorizations().then(pickNewest, () => undefined);

  store.setState({ isLoaded: true, ...(authorizations && { authorizations }) });
};

export const deauthorize = async (authorizationId: string) => {
  await client.applications.deauthorize(authorizationId);

  store.setState(({ authorizations }) => ({
    authorizations: authorizations.filter(({ id }) => id !== authorizationId),
  }));
};
