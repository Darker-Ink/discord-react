export {
  defineSettings,
  type SettingDefinitions,
  type SettingsDeclaration,
  type SettingsGroup,
} from './defineSettings';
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
export { appearance, profiles } from './groups';
export { useSettingsGroups } from './registry';
