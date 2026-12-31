import { useId, useState } from 'react';
import { Slider, Stack, Text } from 'discord-mana';
import styles from './ThemeSlider.module.css';

interface ThemeSliderProps {
  label: string;
  unit: string;
  value: number;
  max: number;

  snapTo?: readonly number[];

  onChange: (value: number) => void;
}

const SNAP_DISTANCE = 10;

export const ThemeSlider = ({ label, unit, value, max, snapTo = [], onChange }: ThemeSliderProps) => {
  const labelId = useId();
  // Can be empty while typing.
  const [typed, setTyped] = useState<string | null>(null);

  const type = (text: string) => {
    const digits = text.replace(/\D/g, '');

    setTyped(digits);

    if (digits) {
      onChange(Math.min(Number(digits), max));
    }
  };

  const slide = (next: number) => {
    // Arrow keys move by one, so snapping would trap them.
    const isStep = Math.abs(next - value) === 1;
    const near = snapTo.find((target) => Math.abs(next - target) <= SNAP_DISTANCE);

    onChange(isStep ? next : (near ?? next));
  };

  return (
    <Stack gap={8}>
      <div className={styles.header}>
        <Text id={labelId} variant="body-md/medium">
          {label}
        </Text>

        <input
          type="text"
          inputMode="numeric"
          aria-labelledby={labelId}
          className={styles.value}
          value={typed ?? `${value}${unit}`}
          onChange={(event) => type(event.target.value)}
          onBlur={() => setTyped(null)}
        />
      </div>

      <Slider
        aria-labelledby={labelId}
        minValue={0}
        maxValue={max}
        value={value}
        hideTooltip
        formatValue={(next) => `${next}${unit}`}
        onChange={slide}
      />
    </Stack>
  );
};
