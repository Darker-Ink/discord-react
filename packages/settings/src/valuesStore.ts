import { createJSONStorage, persist } from 'zustand/middleware';
import { createStore } from 'zustand/vanilla';
import type { SettingValue } from './definitions';

/** By group id, then setting key. Holds only what differs from the default. */
export type SettingValues = Record<string, Record<string, SettingValue>>;

export const valuesStore = createStore<SettingValues>()(
  persist(() => ({}), {
    name: 'discord-react:settings',
    storage: createJSONStorage(() => localStorage),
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
