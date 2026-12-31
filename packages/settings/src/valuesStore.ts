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

/** Saves a value, or forgets it when it's undefined. */
export const writeValue = (groupId: string, key: string, value: SettingValue | undefined) => {
  const { [groupId]: group = {}, ...otherGroups } = valuesStore.getState();
  const { [key]: _previous, ...otherValues } = group;
  const values = value === undefined ? otherValues : { ...otherValues, [key]: value };
  valuesStore.setState(Object.keys(values).length > 0 ? { ...otherGroups, [groupId]: values } : otherGroups, true);
};
