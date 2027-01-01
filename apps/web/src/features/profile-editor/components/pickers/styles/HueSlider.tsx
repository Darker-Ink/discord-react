import { intl, t } from '@discord/i18n';
import { gummyHueToColor, int2hex, PopoutDialog } from 'discord-mana';
import type { KeyboardEvent, PointerEvent } from 'react';
import styles from './HueSlider.module.css';

const STEP = 5;
const LAST_HUE = 359;
const TRACK = [0, 60, 120, 180, 240, 300, 360].map((hue) => int2hex(gummyHueToColor(hue))).join(', ');

interface HueSliderProps {
  /** From 0 to 359. */
  hue: number;

  onChange: (hue: number) => void;
  onConfirm: () => void;
}

export const HueSlider = ({ hue, onChange, onConfirm }: HueSliderProps) => {
  const turn = (by: number) => onChange((hue + by + 360) % 360);

  const actions: Record<string, () => void> = {
    ArrowLeft: () => turn(-STEP),
    ArrowDown: () => turn(-STEP),
    ArrowRight: () => turn(STEP),
    ArrowUp: () => turn(STEP),
    Home: () => onChange(0),
    End: () => onChange(LAST_HUE),
    Enter: onConfirm,
    ' ': onConfirm,
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const action = actions[event.key];

    if (action) {
      event.preventDefault();
      action();
    }
  };

  const follow = (event: PointerEvent<HTMLDivElement>) => {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const share = Math.min(Math.max((event.clientX - left) / width, 0), 1);

    onChange(Math.min(Math.round(share * 360), LAST_HUE));
  };

  return (
    <PopoutDialog aria-label={intl.string(t.CUSTOM_COLOR)} className={styles.popout}>
      <div
        role="slider"
        tabIndex={0}
        aria-label={intl.string(t.CUSTOM_COLOR)}
        aria-valuemin={0}
        aria-valuemax={360}
        aria-valuenow={Math.round(hue)}
        className={styles.track}
        style={{ background: `linear-gradient(to right, ${TRACK})` }}
        onKeyDown={onKeyDown}
        onPointerDown={(event) => {
          event.currentTarget.setPointerCapture(event.pointerId);
          follow(event);
        }}
        onPointerMove={(event) => {
          if (event.currentTarget.hasPointerCapture(event.pointerId)) {
            follow(event);
          }
        }}
      >
        <div
          className={styles.thumb}
          style={{ left: `${(hue / 360) * 100}%`, background: int2hex(gummyHueToColor(hue)) }}
        />
      </div>
    </PopoutDialog>
  );
};
