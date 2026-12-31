interface SettingOptions<Value> {
  label: string;
  description?: string;
  default: Value;

  /** Leaves it off the settings screen, for a setting with a control of its own elsewhere. */
  hidden?: boolean;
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

export interface DataOptions<Value> extends Omit<SettingOptions<Value>, 'hidden'> {
  isValid: (value: unknown) => value is Value;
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

/** A value with a shape of its own. No generated control fits it, so it's always hidden. */
export interface DataSetting<Value = unknown> extends DataOptions<Value> {
  type: 'data';
  hidden: true;
}

export type Setting = ToggleSetting | SelectSetting | SliderSetting | DataSetting;

export type SettingValue<Definition extends Setting = Setting> = Definition['default'];

export const toggle = (options: ToggleOptions): ToggleSetting => ({ type: 'toggle', ...options });

export const select = <const Value extends string>(options: SelectOptions<Value>): SelectSetting<Value> => ({
  type: 'select',
  ...options,
});

export const slider = (options: SliderOptions): SliderSetting => ({ type: 'slider', ...options });

export const data = <Value>(options: DataOptions<Value>): DataSetting<Value> => ({
  type: 'data',
  hidden: true,
  ...options,
});

/** Saved values can be from an older version, so check them. */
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

    case 'data':
      return setting.isValid(value);
  }
};
