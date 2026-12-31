import { useStore } from 'zustand';
import { isValidValue, type Setting, type SettingValue } from './definitions';
import { registerGroup, unregisterGroup } from './registry';
import { valuesStore, writeValue, type SettingValues } from './valuesStore';

export type SettingDefinitions = Record<string, Setting>;

export interface SettingsDeclaration<Settings extends SettingDefinitions = SettingDefinitions> {
  id: string;
  title: string;
  description?: string;
  settings: Settings;
}

// Methods rather than function properties, so that a group with known keys still fits the general type.
export interface SettingsGroup<
  Settings extends SettingDefinitions = SettingDefinitions,
> extends SettingsDeclaration<Settings> {
  get<Key extends keyof Settings & string>(key: Key): SettingValue<Settings[Key]>;
  set<Key extends keyof Settings & string>(key: Key, value: SettingValue<Settings[Key]>): void;
  reset(key: keyof Settings & string): void;
  /** React hook: the current value, kept up to date. */
  use<Key extends keyof Settings & string>(key: Key): SettingValue<Settings[Key]>;
  /** Calls the listener with the new value each time this setting changes. */
  subscribe<Key extends keyof Settings & string>(
    key: Key,
    listener: (value: SettingValue<Settings[Key]>) => void,
  ): () => void;
  /** Takes the group off the settings screen. Its values stay saved for when it comes back. */
  unregister(): void;
}

/** Declares a group of settings, which also puts it on the settings screen. */
export const defineSettings = <Settings extends SettingDefinitions>(
  declaration: SettingsDeclaration<Settings>,
): SettingsGroup<Settings> => {
  const { id, settings } = declaration;

  const read = <Key extends keyof Settings & string>(values: SettingValues, key: Key): SettingValue<Settings[Key]> => {
    const saved = values[id]?.[key];
    return isValidValue(settings[key], saved) ? saved : settings[key].default;
  };

  const group: SettingsGroup<Settings> = {
    ...declaration,
    get: (key) => read(valuesStore.getState(), key),
    set: (key, value) => writeValue(id, key, value === settings[key].default ? undefined : value),
    reset: (key) => writeValue(id, key, undefined),
    use: (key) => useStore(valuesStore, (values) => read(values, key)),
    subscribe: (key, listener) =>
      valuesStore.subscribe((values, previousValues) => {
        const value = read(values, key);
        if (value !== read(previousValues, key)) listener(value);
      }),
    unregister: () => unregisterGroup(group),
  };
  registerGroup(group);
  return group;
};
