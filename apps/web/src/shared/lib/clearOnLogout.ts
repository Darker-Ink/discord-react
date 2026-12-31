import type { StoreApi } from 'zustand/vanilla';
import { client } from './client';

/** For what belongs to the account, so that the next one doesn't see it. */
export const clearOnLogout = <State>(store: StoreApi<State>) => {
  client.subscribe('LOGOUT', () => store.setState(store.getInitialState(), true));
};
