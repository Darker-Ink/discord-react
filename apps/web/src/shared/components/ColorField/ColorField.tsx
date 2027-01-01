import { intl, t } from '@discord-react/intl';
import { useRef } from 'react';
import {
  ColorPicker,
  CustomColorButton,
  CustomColorPicker,
  DefaultColorButton,
  Field,
  Popout,
  Tooltip,
  type CustomColorButtonProps,
  type DefaultColorButtonProps,
  type FieldOwnProps,
} from 'discord-mana';
import { PRESET_COLORS } from './presetColors';
import styles from './ColorField.module.css';

export interface ColorFieldProps extends FieldOwnProps {
  /** Null is the default color. */
  value: number | null;

  onChange: (color: number | null) => void;

  /** Shown on the big button for "no color of its own". */
  defaultColor: number;

  presets?: readonly number[];
}

/** Two big buttons (default and custom) next to a grid of preset colors. */
export const ColorField = ({
  value,
  onChange,
  defaultColor,
  presets = PRESET_COLORS,
  disabled,
  ...fieldProps
}: ColorFieldProps) => {
  const customButtonRef = useRef<HTMLDivElement>(null);
  const customColor = value === null || presets.includes(value) ? null : value;

  const renderDefaultButton = (props: DefaultColorButtonProps) => (
    <Tooltip text={intl.string(t.DEFAULT)} position="bottom">
      <div>
        <DefaultColorButton {...props} onChange={() => onChange(null)} />
      </div>
    </Tooltip>
  );

  const renderCustomButton = (props: CustomColorButtonProps) => (
    <Popout
      targetElementRef={customButtonRef}
      position="bottom"
      renderPopout={() => <CustomColorPicker value={value ?? defaultColor} onChange={onChange} />}
    >
      {(triggerProps) => (
        <Tooltip text={intl.string(t.CUSTOM_COLOR)} position="bottom">
          <div {...triggerProps} ref={customButtonRef}>
            <CustomColorButton
              {...props}
              customColor={props.customColor ?? value}
              aria-label={intl.string(t.CUSTOM_COLOR)}
            />
          </div>
        </Tooltip>
      )}
    </Popout>
  );

  return (
    <Field {...fieldProps} disabled={disabled}>
      <ColorPicker
        className={styles.picker}
        colors={presets}
        value={value ?? defaultColor}
        defaultColor={defaultColor}
        customColor={customColor}
        disabled={disabled}
        onChange={(color) => onChange(color as number)}
        renderDefaultButton={renderDefaultButton}
        renderCustomButton={renderCustomButton}
        allowBlackCustomColor
      />
    </Field>
  );
};
