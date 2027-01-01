import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import { Clickable, ColorPicker, CustomColorPicker, EyeDropperIcon, Popout, Tooltip } from 'discord-mana';
import { useRef } from 'react';
import { DEFAULT_COLOR, GRADIENTS } from '@/features/server-settings/pages/roles/lib/roleStyles';
import styles from './GradientPicker.module.css';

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

interface GradientPickerProps {
  start: number;
  end: number;
  disabled?: boolean;
  onChange: (start: number, end: number) => void;
}

/** Discord's gradients, and two colors of one's own. */
export const GradientPicker = ({ start, end, disabled, onChange }: GradientPickerProps) => {
  const renderEndColors = () => (
    <div className={styles.custom} style={{ background: `linear-gradient(90deg, ${toHex(start)}, ${toHex(end)})` }}>
      <EndColorButton
        label={intl.string(t.CUSTOM_GRADIENT_START_COLOR)}
        color={start}
        disabled={disabled}
        onChange={(color) => onChange(color, end)}
      />

      <EndColorButton
        label={intl.string(t.CUSTOM_GRADIENT_END_COLOR)}
        color={end}
        disabled={disabled}
        onChange={(color) => onChange(start, color)}
      />
    </div>
  );

  return (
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

        onChange(primary, secondary);
      }}
      renderDefaultButton={() => null}
      renderCustomButton={() => null}
      renderGradientCustomButton={renderEndColors}
    />
  );
};
