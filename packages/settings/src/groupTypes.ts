import type { TextSource } from '@discord-react/intl';
import type { Setting, SettingValue } from './definitions';

export type SettingDefinitions = Record<string, Setting>;

export type SettingKey<Settings extends SettingDefinitions> = keyof Settings & string;

export interface SettingsDeclaration<Settings extends SettingDefinitions = SettingDefinitions> {
  id: string;
  title: TextSource;
  description?: TextSource;

  /** Somewhere else in the settings, so it isn't on the page with everything that only this client has. */
  hasOwnPage?: boolean;

  settings: Settings;
}

/** Methods and not properties, so a specific group is assignable to `SettingsGroup`. */
export interface SettingsGroup<
  Settings extends SettingDefinitions = SettingDefinitions,
> extends SettingsDeclaration<Settings> {
  get<Key extends SettingKey<Settings>>(key: Key): SettingValue<Settings[Key]>;
  set<Key extends SettingKey<Settings>>(key: Key, value: SettingValue<Settings[Key]>): void;

  reset(key: SettingKey<Settings>): void;

  /** React hook. */
  use<Key extends SettingKey<Settings>>(key: Key): SettingValue<Settings[Key]>;

  /** Returns the unsubscribe function. */
  subscribe<Key extends SettingKey<Settings>>(
    key: Key,
    listener: (value: SettingValue<Settings[Key]>) => void,
  ): () => void;

  /** Hides the group. Its saved values are kept. */
  unregister(): void;
}
