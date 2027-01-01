import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Clickable,
  ColorPicker,
  CustomColorPicker,
  EyeDropperIcon,
  Field,
  Popout,
  Tooltip,
  type FieldOwnProps,
} from 'discord-mana';
import { useRef } from 'react';
import { DEFAULT_COLOR, GRADIENTS, setRoleColors } from '@/features/server-settings/pages/roles/lib/roleStyles';
import styles from './RoleGradientField.module.css';

const toHex = (color: number) => `#${color.toString(16).padStart(6, '0')}`;

/** From 0 to 1. A dark color gets a light ring, so that it can be seen on the gradient. */
const getDarkness = (color: number) => {
  const [red, green, blue] = [color >> 16, (color >> 8) & 255, color & 255] as const;

  return 1 - (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
};

interface EndColorButtonProps {
  label: string;
  color: number;
  disabled?: boolean;
  onChange: (color: number) => void;
}

const EndColorButton = ({ label, color, disabled, onChange }: EndColorButtonProps) => {
  const buttonRef = useRef<HTMLDivElement>(null);

  const button = (
    <div className={clsx(styles.button, getDarkness(color) > 0.1 && styles.onDark)}>
      <div className={styles.color} style={{ background: toHex(color) }}>
        <EyeDropperIcon size="custom" color="currentColor" width={14} height={14} />
      </div>
    </div>
  );

  if (disabled) {
    return <div className={styles.disabled}>{button}</div>;
  }

  return (
    <Popout
      targetElementRef={buttonRef}
      position="right"
      renderPopout={() => <CustomColorPicker value={color} onChange={onChange} />}
    >
      {(popoutProps) => (
        <div ref={buttonRef}>
          <Clickable {...popoutProps} aria-label={label}>
            <Tooltip text={label} position="bottom">
              {button}
            </Tooltip>
          </Clickable>
        </div>
      )}
    </Popout>
  );
};

interface RoleGradientFieldProps extends FieldOwnProps {
  role: Role;
}

/** The two colors of a gradient. */
export const RoleGradientField = ({ role, disabled, ...fieldProps }: RoleGradientFieldProps) => {
  const start = role.color;
  const end = role.colors?.secondary_color ?? DEFAULT_COLOR;

  const change = (primary: number, secondary: number) => {
    setRoleColors(role, { primary_color: primary, secondary_color: secondary, tertiary_color: null });
  };

  const renderEndColors = () => (
    <div className={styles.custom} style={{ background: `linear-gradient(90deg, ${toHex(start)}, ${toHex(end)})` }}>
      <EndColorButton
        label={intl.string(t.CUSTOM_GRADIENT_START_COLOR)}
        color={start}
        disabled={disabled}
        onChange={(color) => change(color, end)}
      />

      <EndColorButton
        label={intl.string(t.CUSTOM_GRADIENT_END_COLOR)}
        color={end}
        disabled={disabled}
        onChange={(color) => change(start, color)}
      />
    </div>
  );

  return (
    <Field {...fieldProps} disabled={disabled}>
      <ColorPicker
        isGradient
        colors={GRADIENTS}
        gradientColors={[start, end]}
        value={start}
        customColor={null}
        defaultColor={DEFAULT_COLOR}
        disabled={disabled}
        onChange={(colors) => {
          const [primary, secondary] = colors as [number, number];

          change(primary, secondary);
        }}
        renderDefaultButton={() => null}
        renderCustomButton={() => null}
        renderGradientCustomButton={renderEndColors}
      />
    </Field>
  );
};
