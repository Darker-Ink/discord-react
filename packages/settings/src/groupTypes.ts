import type { Setting, SettingValue } from './definitions';

export type SettingDefinitions = Record<string, Setting>;

export type SettingKey<Settings extends SettingDefinitions> = keyof Settings & string;

export interface SettingsDeclaration<Settings extends SettingDefinitions = SettingDefinitions> {
  id: string;
  title: string;
  description?: string;
  settings: Settings;
}

/** A declared group of settings. Written as methods, so that a group with known keys still fits the general type. */
export interface SettingsGroup<
  Settings extends SettingDefinitions = SettingDefinitions,
> extends SettingsDeclaration<Settings> {
  get<Key extends SettingKey<Settings>>(key: Key): SettingValue<Settings[Key]>;
  set<Key extends SettingKey<Settings>>(key: Key, value: SettingValue<Settings[Key]>): void;

  /** Puts a setting back to its default. */
  reset(key: SettingKey<Settings>): void;

  /** React hook: the current value, kept up to date. */
  use<Key extends SettingKey<Settings>>(key: Key): SettingValue<Settings[Key]>;

  /** Calls the listener with the new value each time this setting changes. */
  subscribe<Key extends SettingKey<Settings>>(
    key: Key,
    listener: (value: SettingValue<Settings[Key]>) => void,
  ): () => void;

  /** Takes the group off the settings screen. Its values stay saved for when it comes back. */
  unregister(): void;
}
