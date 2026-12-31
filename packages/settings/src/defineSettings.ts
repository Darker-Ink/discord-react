import { useStore } from 'zustand';
import { isValidValue, type SettingValue } from './definitions';
import type { SettingDefinitions, SettingKey, SettingsDeclaration, SettingsGroup } from './groupTypes';
import { registerGroup, unregisterGroup } from './registry';
import { forgetValue, saveValue, valuesStore, type SettingValues } from './valuesStore';

/** Declares a group of settings, which also puts it on the settings screen. */
export const defineSettings = <Settings extends SettingDefinitions>(
  declaration: SettingsDeclaration<Settings>,
): SettingsGroup<Settings> => {
  const { id, settings } = declaration;

  const read = <Key extends SettingKey<Settings>>(values: SettingValues, key: Key): SettingValue<Settings[Key]> => {
    const setting = settings[key];
    const saved = values[id]?.[key];

    return isValidValue(setting, saved) ? saved : setting.default;
  };

  const group: SettingsGroup<Settings> = {
    ...declaration,

    get: (key) => read(valuesStore.getState(), key),

    set: (key, value) => {
      if (value === settings[key].default) {
        forgetValue(id, key);
      } else {
        saveValue(id, key, value);
      }
    },

    reset: (key) => forgetValue(id, key),

    use: (key) => useStore(valuesStore, (values) => read(values, key)),

    subscribe: (key, listener) => {
      return valuesStore.subscribe((values, previousValues) => {
        const value = read(values, key);

        if (value !== read(previousValues, key)) {
          listener(value);
        }
      });
    },

    unregister: () => unregisterGroup(group),
  };

  registerGroup(group);

  return group;
};
