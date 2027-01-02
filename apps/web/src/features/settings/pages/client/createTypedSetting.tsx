import { getText } from '@discord/i18n';
import { isValidValue, type NumberSetting, type SettingsGroup, type TextSetting } from '@discord/settings';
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

  /** What's in the field while the user types, which can be empty or too small. Only numbers that fit are saved. */
  const [typed, setTyped] = useState<{ value: number | undefined } | null>(null);

  const change = (value: number | undefined) => {
    setTyped({ value });

    if (value !== undefined && isValidValue(setting, value)) {
      group.set(name, value);
    }
  };

  return (
    <NumberInput
      {...getTexts(setting)}
      value={typed ? typed.value : savedValue}
      min={min}
      max={max}
      step={step}
      onChange={change}
      onBlur={() => setTyped(null)}
    />
  );
};

/** Something to type in, for a setting of a feature or a plugin. */
export const createTypedSetting = (group: SettingsGroup, name: string, setting: TextSetting | NumberSetting) => {
  return setting.type === 'text'
    ? () => <TextField group={group} name={name} setting={setting} />
    : () => <NumberField group={group} name={name} setting={setting} />;
};
