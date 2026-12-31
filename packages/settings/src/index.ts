export { defineSettings } from './defineSettings';

export {
  select,
  slider,
  toggle,
  type SelectSetting,
  type Setting,
  type SettingValue,
  type SliderSetting,
  type ToggleSetting,
} from './definitions';

export type { SettingDefinitions, SettingsDeclaration, SettingsGroup } from './groupTypes';
export { appearance, profiles } from './groups';
export { useSettingsGroups } from './registry';
