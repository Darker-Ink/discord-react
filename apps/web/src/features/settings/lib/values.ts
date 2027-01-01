import { getUserSetting, type UserSettingName, type UserSettingValue } from '@discord-react/core';
import type { SettingsGroup } from '@discord-react/settings';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** Where a setting's value is kept. Spread it into the setting. */
export interface ValueSource<Value> {
  useValue: () => Value;
  setValue: (value: Value) => void;
}

/** A setting of the account, which is the same on every device. */
export const accountSetting = <Name extends UserSettingName>(name: Name): ValueSource<UserSettingValue<Name>> => ({
  useValue: () => useClientStore('userSettings', ({ settings }) => getUserSetting(settings, name)),
  setValue: (value) => client.settings.set(name, value),
});

type GroupSettings<Group> = Group extends SettingsGroup<infer Settings> ? Settings : never;

/** A setting that's only on this device. */
export const deviceSetting = <
  Group extends Pick<SettingsGroup, 'get'>,
  Key extends keyof GroupSettings<Group> & string,
>(
  group: Group,
  key: Key,
): ValueSource<GroupSettings<Group>[Key]['default']> => {
  const settingsGroup = group as unknown as SettingsGroup;

  return {
    useValue: () => settingsGroup.use(key) as GroupSettings<Group>[Key]['default'],
    setValue: (value) => settingsGroup.set(key, value),
  };
};

/** For a switch that's on when the setting is off. */
export const inverted = ({ useValue, setValue }: ValueSource<boolean>): ValueSource<boolean> => ({
  useValue: () => !useValue(),
  setValue: (value) => setValue(!value),
});
