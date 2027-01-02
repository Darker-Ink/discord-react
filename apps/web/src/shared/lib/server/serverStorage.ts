import { createJSONStorage } from 'zustand/middleware';
import { currentServer } from './currentServer';

/** What's about this device, and not about an account. */
const SHARED_KEYS = new Set(['voice', 'streams']);

// Ids can be the same on two servers. Discord's are where they always were.
const PREFIX = currentServer ? `${new URL(currentServer.endpoints.api).host}:` : '';

const getKey = (name: string) => (SHARED_KEYS.has(name) ? name : PREFIX + name);

/** `localStorage`, apart for each server. Use it for everything that's about an account or has ids. */
export const serverStorage = {
  getItem: (name: string) => localStorage.getItem(getKey(name)),
  setItem: (name: string, value: string) => localStorage.setItem(getKey(name), value),
  removeItem: (name: string) => localStorage.removeItem(getKey(name)),
};

/** For stores that keep what's in them. */
export const createServerStorage = <State>() => createJSONStorage<State>(() => serverStorage);
