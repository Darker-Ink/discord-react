import type { Stores } from '@discord-react/core';
import { useStore, type StoreApi } from 'zustand';
import { useShallow } from 'zustand/react/shallow';
import { client } from '@/shared/lib/client';

type States = { [Name in keyof Stores]: ReturnType<Stores[Name]['getState']> };

const stores: { [Name in keyof Stores]: Pick<StoreApi<States[Name]>, 'getState' | 'getInitialState' | 'subscribe'> } =
  client.stores;

/** Reads from one of the client's stores. New arrays and objects with the same items don't render again. */
export const useClientStore = <Name extends keyof Stores, Selected>(
  name: Name,
  selector: (state: States[Name]) => Selected,
): Selected => useStore(stores[name], useShallow(selector));
