import { followStore, type Stores } from '@discord/core';
import { useStore, type StoreApi } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { client } from '@/shared/lib/client';

type States = { [Name in keyof Stores]: ReturnType<Stores[Name]['getState']> };

type FollowedStore<State> = Pick<StoreApi<State>, 'getState' | 'getInitialState' | 'subscribe'>;

/** Components look at a store once after many events, and only one follower of the store tells them all. */
const follow = <State>(store: FollowedStore<State>): FollowedStore<State> => {
  const listeners = new Set<(state: State, previous: State) => void>();

  followStore(store, (state, previous) => listeners.forEach((listener) => listener(state, previous)));

  return {
    getState: store.getState,
    getInitialState: store.getInitialState,

    subscribe: (listener) => {
      listeners.add(listener);

      return () => void listeners.delete(listener);
    },
  };
};

const stores = Object.fromEntries(
  Object.entries(client.stores).map(([name, store]) => [name, follow(store as FollowedStore<object>)]),
) as unknown as { [Name in keyof Stores]: FollowedStore<States[Name]> };

/** Reads from one of the client's stores. New arrays and objects with the same items don't render again. */
export const useClientStore = <Name extends keyof Stores, Selected>(
  name: Name,
  selector: (state: States[Name]) => Selected,
): Selected => useStore(stores[name], useShallow(selector));
