import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import type { SettingsGroup } from './groupTypes';

interface RegistryState {
  groups: SettingsGroup[];
}

const registry = createStore<RegistryState>(() => ({ groups: [] }));

/** Adds a group, in place of an earlier one with the same id (a hot reload runs its declaration again). */
export const registerGroup = (group: SettingsGroup) => {
  const { groups } = registry.getState();
  const index = groups.findIndex(({ id }) => id === group.id);

  registry.setState({
    groups: index === -1 ? [...groups, group] : groups.with(index, group),
  });
};

export const unregisterGroup = (group: SettingsGroup) => {
  const { groups } = registry.getState();

  registry.setState({
    groups: groups.filter((other) => other !== group),
  });
};

/** Every registered group, for the settings screen. */
export const useSettingsGroups = () => useStore(registry, ({ groups }) => groups);
