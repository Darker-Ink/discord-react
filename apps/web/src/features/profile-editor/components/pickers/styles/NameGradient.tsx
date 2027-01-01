import { intl, t } from '@discord/i18n';
import { clsx } from 'clsx';
import {
  Clickable,
  CustomColorPicker,
  getDarkness,
  getGradientBackground,
  int2hex,
  Popout,
  Tooltip,
} from 'discord-mana';
import { useRef } from 'react';
import styles from './NameGradient.module.css';

/** From this on a color gets a light ring. */
const DARK_FROM = 0.1;

const getLabel = (index: number, count: number) => {
  if (count > 2) {
    return intl.formatToPlainString(t.CUSTOM_GRADIENT_NUMBERED, { number: index + 1 });
  }

  return intl.string(index === 0 ? t.CUSTOM_GRADIENT_START_COLOR : t.CUSTOM_GRADIENT_END_COLOR);
};

interface StopProps {
  label: string;
  color: number;
  onChange: (color: number) => void;
}

const Stop = ({ label, color, onChange }: StopProps) => {
  const ref = useRef<HTMLDivElement>(null);

  return (
    <Popout
      targetElementRef={ref}
      position="top"
      renderPopout={() => <CustomColorPicker eagerUpdate value={color} onChange={onChange} />}
    >
      {(popoutProps) => (
        <Tooltip text={label} position="bottom">
          <Clickable {...popoutProps} innerRef={ref} aria-label={label} className={styles.stop}>
            <div
              className={clsx(styles.color, getDarkness(color) > DARK_FROM && styles.onDark)}
              style={{ background: int2hex(color) }}
            />
          </Clickable>
        </Tooltip>
      )}
    </Popout>
  );
};

interface NameGradientProps {
  colors: number[];
  onChange: (colors: number[]) => void;
}

/** The gradient, with each of its colors on it to change them. */
export const NameGradient = ({ colors, onChange }: NameGradientProps) => (
  <div
    className={clsx(styles.bar, colors.length > 2 && styles.long)}
    style={{ background: getGradientBackground(colors, 90) }}
  >
    {colors.map((color, index) => (
      <Stop
        key={index}
        label={getLabel(index, colors.length)}
        color={color}
        onChange={(newColor) => onChange(colors.with(index, newColor))}
      />
    ))}
  </div>
);
