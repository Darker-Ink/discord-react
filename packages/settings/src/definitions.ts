interface SettingOptions<Value> {
  label: string;
  description?: string;
  default: Value;
}

export type ToggleOptions = SettingOptions<boolean>;

export interface SelectOptions<Value extends string> extends SettingOptions<NoInfer<Value>> {
  options: readonly { value: Value; label: string }[];
}

export interface SliderOptions extends SettingOptions<number> {
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface ToggleSetting extends ToggleOptions {
  type: 'toggle';
}

export interface SelectSetting<Value extends string = string> extends SelectOptions<Value> {
  type: 'select';
}

export interface SliderSetting extends SliderOptions {
  type: 'slider';
}

export type Setting = ToggleSetting | SelectSetting | SliderSetting;

export type SettingValue<Definition extends Setting = Setting> = Definition['default'];

export const toggle = (options: ToggleOptions): ToggleSetting => ({ type: 'toggle', ...options });

export const select = <const Value extends string>(options: SelectOptions<Value>): SelectSetting<Value> => ({
  type: 'select',
  ...options,
});

export const slider = (options: SliderOptions): SliderSetting => ({ type: 'slider', ...options });

/** Whether a value still fits the declaration; saved ones may come from an older version. */
export const isValidValue = <Definition extends Setting>(
  setting: Definition,
  value: unknown,
): value is SettingValue<Definition> => {
  switch (setting.type) {
    case 'toggle':
      return typeof value === 'boolean';

    case 'select':
      return setting.options.some((option) => option.value === value);

    case 'slider':
      return typeof value === 'number' && value >= setting.min && value <= setting.max;
  }
};
