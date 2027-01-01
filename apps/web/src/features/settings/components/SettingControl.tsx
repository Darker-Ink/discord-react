import { getText } from '@discord-react/intl';
import type { Setting, SettingsGroup } from '@discord-react/settings';
import { Select, Slider, Switch } from 'discord-mana';

interface SettingControlProps {
  group: SettingsGroup;
  name: string;
  setting: Setting;
}

export const SettingControl = ({ group, name, setting }: SettingControlProps) => {
  const value = group.use(name);

  if (setting.type === 'data') {
    return null;
  }

  const label = getText(setting.label);
  const description = setting.description && getText(setting.description);

  switch (setting.type) {
    case 'toggle':
      return (
        <Switch
          label={label}
          description={description}
          checked={value === true}
          onChange={(checked) => group.set(name, checked)}
        />
      );

    case 'select':
      return (
        <Select
          label={label}
          description={description}
          selectionMode="single"
          fullWidth
          options={setting.options.map((option) => ({
            id: option.value,
            value: option.value,
            label: getText(option.label),
          }))}
          value={String(value)}
          onSelectionChange={(next) => {
            if (typeof next === 'string') {
              group.set(name, next);
            }
          }}
        />
      );

    case 'slider':
      return (
        <Slider
          label={label}
          description={description}
          minValue={setting.min}
          maxValue={setting.max}
          step={setting.step}
          value={Number(value)}
          onChange={(next) => group.set(name, next)}
          formatValue={(next) => `${next}${setting.unit ?? ''}`}
        />
      );
  }
};
