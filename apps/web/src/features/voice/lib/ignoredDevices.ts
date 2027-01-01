import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';

/** The names of devices that the user never wants to be asked about. */
const store = createStore<Record<string, boolean>>()(
  persist(() => ({}), {
    name: 'discord-react:ignored-devices',
    storage: createJSONStorage(() => localStorage),
  }),
);

export const ignoreDevice = (name: string) => store.setState({ [name]: true });

export const isIgnoredDevice = (name: string) => store.getState()[name] ?? false;
