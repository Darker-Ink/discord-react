import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { SettingsGroup } from './defineSettings';

const registry = createStore<{ groups: SettingsGroup[] }>(() => ({ groups: [] }));

/** Adds a group, in place of an earlier one with the same id (a hot reload runs its declaration again). */
export const registerGroup = (group: SettingsGroup) =>
  registry.setState(({ groups }) => ({
    groups: groups.some(({ id }) => id === group.id)
      ? groups.map((other) => (other.id === group.id ? group : other))
      : [...groups, group],
  }));

export const unregisterGroup = (group: SettingsGroup) =>
  registry.setState(({ groups }) => ({ groups: groups.filter((other) => other !== group) }));

/** Every registered group, for the settings screen. */
export const useSettingsGroups = () => useStore(registry, ({ groups }) => groups);
