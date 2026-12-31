import type { Setting, SettingsGroup } from '@discord-react/settings';
import { Select, Slider, Switch } from 'discord-mana';

interface SettingControlProps {
  group: SettingsGroup;
  name: string;
  setting: Setting;
}

/** The control for one setting, picked by the setting's type. */
export const SettingControl = ({ group, name, setting }: SettingControlProps) => {
  const { label, description } = setting;
  const value = group.use(name);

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
          options={setting.options.map((option) => ({ id: option.value, ...option }))}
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
