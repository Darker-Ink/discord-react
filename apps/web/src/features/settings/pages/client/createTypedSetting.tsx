import { getText } from '@discord/i18n';
import type { NumberSetting, SettingsGroup, TextSetting } from '@discord/settings';
import { NumberInput, TextArea, TextInput } from 'discord-mana';
import { useState } from 'react';

interface TypedSettingProps<Setting> {
  group: SettingsGroup;
  name: string;
  setting: Setting;
}

const getTexts = ({ label, description }: TextSetting | NumberSetting) => ({
  label: getText(label),
  description: description && getText(description),
});

const TextField = ({ group, name, setting }: TypedSettingProps<TextSetting>) => {
  const Input = setting.hasLines ? TextArea : TextInput;

  return (
    <Input
      {...getTexts(setting)}
      value={group.use(name) as string}
      placeholder={setting.placeholder && getText(setting.placeholder)}
      onChange={(value: string) => group.set(name, value)}
    />
  );
};

const NumberField = ({ group, name, setting }: TypedSettingProps<NumberSetting>) => {
  const { min, max, step } = setting;
  const savedValue = group.use(name) as number;

  // Empty while another number is typed.
  const [isEmpty, setIsEmpty] = useState(false);

  const save = (value: number | undefined) => {
    setIsEmpty(value === undefined);

    if (value !== undefined) {
      group.set(name, value);
    }
  };

  return (
    <NumberInput
      {...getTexts(setting)}
      value={isEmpty ? undefined : savedValue}
      min={min}
      max={max}
      step={step}
      onChange={save}
      onBlur={() => setIsEmpty(false)}
    />
  );
};

/** Something to type in, for a setting of a feature or a plugin. */
export const createTypedSetting = (group: SettingsGroup, name: string, setting: TextSetting | NumberSetting) => {
  return setting.type === 'text'
    ? () => <TextField group={group} name={name} setting={setting} />
    : () => <NumberField group={group} name={name} setting={setting} />;
};
