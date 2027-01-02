import type { TextSource } from '@discord/i18n';

interface SettingOptions<Value> {
  label: TextSource;
  description?: TextSource;
  default: Value;

  /** Not on the generated settings page. Use it when the setting has its own UI. */
  hidden?: boolean;
}

export type ToggleOptions = SettingOptions<boolean>;

export interface SelectOptions<Value extends string> extends SettingOptions<NoInfer<Value>> {
  options: readonly {
    value: Value;
    label: TextSource;

    /** The address of a small picture of what it looks like. */
    image?: string;
  }[];
}

export interface SliderOptions extends SettingOptions<number> {
  min: number;
  max: number;
  step: number;
  unit?: string;
}

export interface TextOptions extends SettingOptions<string> {
  placeholder?: TextSource;

  /** For longer text. */
  hasLines?: boolean;
}

export interface NumberOptions extends SettingOptions<number> {
  min?: number;
  max?: number;
  step?: number;
}

export interface DataOptions<Value> {
  default: Value;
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

export interface TextSetting extends TextOptions {
  type: 'text';
}

export interface NumberSetting extends NumberOptions {
  type: 'number';
}

/** For values that need their own UI, like a custom theme. */
export interface DataSetting<Value = unknown> extends DataOptions<Value> {
  type: 'data';
  hidden: true;
}

export type Setting = ToggleSetting | SelectSetting | SliderSetting | TextSetting | NumberSetting | DataSetting;

export type SettingValue<Definition extends Setting = Setting> = Definition['default'];

export const toggle = (options: ToggleOptions): ToggleSetting => ({ type: 'toggle', ...options });

export const select = <const Value extends string>(options: SelectOptions<Value>): SelectSetting<Value> => ({
  type: 'select',
  ...options,
});

export const slider = (options: SliderOptions): SliderSetting => ({ type: 'slider', ...options });

export const text = (options: TextOptions): TextSetting => ({ type: 'text', ...options });

/** A box to type a number in. */
export const number = (options: NumberOptions): NumberSetting => ({ type: 'number', ...options });

export const data = <Value>(options: DataOptions<Value>): DataSetting<Value> => ({
  type: 'data',
  hidden: true,
  ...options,
});

/** On or off, for a page that's made by hand. */
export const flag = (defaultValue: boolean) =>
  data<boolean>({ default: defaultValue, isValid: (value) => typeof value === 'boolean' });

/** One of some values, for a page that's made by hand. */
export const choice = <const Value extends string | number>(
  values: readonly Value[],
  defaultValue: NoInfer<Value>,
): DataSetting<Value> =>
  data<Value>({ default: defaultValue, isValid: (value): value is Value => values.some((other) => other === value) });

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

    case 'text':
      return typeof value === 'string';

    case 'number':
      return typeof value === 'number' && value >= (setting.min ?? -Infinity) && value <= (setting.max ?? Infinity);

    case 'data':
      return setting.isValid(value);
  }
};
