import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import type { SettingValue } from './definitions';
import { moveValues } from './moveValues';

/** Group id, then setting key. Defaults aren't stored. */
export type SettingValues = Record<string, Record<string, SettingValue>>;

export const valuesStore = createStore<SettingValues>()(
  persist(() => ({}), {
    name: 'discord-react:settings',
    storage: createJSONStorage(() => localStorage),
    version: 1,
    migrate: (saved) => moveValues(saved as SettingValues),
  }),
);

export const saveValue = (groupId: string, key: string, value: SettingValue) => {
  valuesStore.setState((values) => ({
    [groupId]: { ...values[groupId], [key]: value },
  }));
};

export const forgetValue = (groupId: string, key: string) => {
  valuesStore.setState((values) => {
    const { [key]: _forgotten, ...rest } = values[groupId] ?? {};

    return { [groupId]: rest };
  });
};

/** Every group whose id starts like this, also ones that aren't there anymore. */
export const forgetGroups = (idStart: string) => {
  valuesStore.setState(
    (values) => Object.fromEntries(Object.entries(values).filter(([id]) => !id.startsWith(idStart))),
    true,
  );
};
