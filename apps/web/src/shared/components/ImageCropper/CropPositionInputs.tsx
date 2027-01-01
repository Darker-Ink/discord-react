import { intl, t } from '@discord/i18n';
import { useRef, useState, type KeyboardEvent } from 'react';
import { HiddenVisually } from 'discord-mana';
import type { CropLayout, Point } from './geometry';
import type { ImageCrop } from './useImageCrop';

const STEP = 4;
const BIG_STEP = 40;

/** These move a slider all the way, which Discord leaves to the browser. */
const JUMP_KEYS = new Set(['Home', 'End', 'PageUp', 'PageDown']);

type Axis = keyof Point;

const DIRECTIONS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** From 0 (all the way to the left or top) to 100. */
const toPercent = (position: number, limit: number) => (limit > 0 ? Math.round(50 + (position / limit) * 50) : 50);

const fromPercent = (percent: number, limit: number) => ((percent - 50) / 50) * limit;

/** How much of the image is hidden on both sides, in percent. */
const getHiddenShares = (position: number, limit: number, size: number) => {
  return [limit - position, limit + position].map((hidden) => Math.round((hidden / (2 * limit + size)) * 100));
};

interface CropPositionInputsProps {
  crop: ImageCrop;
  layout: CropLayout;
  disabled: boolean;

  /** Says how to get the image to move, while it can't. */
  'aria-describedby'?: string;
}

/** Two sliders that only the keyboard and screen readers get to see, to move the image without a mouse. */
export const CropPositionInputs = ({
  crop,
  layout,
  disabled,
  'aria-describedby': describedBy,
}: CropPositionInputsProps) => {
  const { position, limit } = layout;
  const [leftValue, rightValue] = getHiddenShares(position.x, limit.x, layout.crop.width);
  const [topValue, bottomValue] = getHiddenShares(position.y, limit.y, layout.crop.height);

  const xRef = useRef<HTMLInputElement>(null);
  const yRef = useRef<HTMLInputElement>(null);
  const [lastAxis, setLastAxis] = useState<Axis>('x');

  // Tab only stops at the last used one, since the arrow keys move in all directions.
  const otherAxis = lastAxis === 'x' ? 'y' : 'x';
  const axis = limit[lastAxis] === 0 && limit[otherAxis] > 0 ? otherAxis : lastAxis;

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = DIRECTIONS[event.key];

    if (disabled || (!direction && !JUMP_KEYS.has(event.key))) {
      return;
    }

    event.stopPropagation();

    if (!direction) {
      return;
    }

    event.preventDefault();

    const distance = event.shiftKey ? BIG_STEP : STEP;
    const direct: Axis = direction.x === 0 ? 'y' : 'x';

    if (limit[direct] > 0) {
      crop.moveTo({ x: position.x + direction.x * distance, y: position.y + direction.y * distance });
      setLastAxis(direct);
      (direct === 'x' ? xRef : yRef).current?.focus({ preventScroll: true });
    }
  };

  return (
    <HiddenVisually onKeyDown={handleKeyDown}>
      <input
        ref={xRef}
        type="range"
        tabIndex={axis === 'x' ? 0 : -1}
        aria-label={intl.string(t.IMAGE_CROP_X_POSITION_A11Y_LABEL)}
        aria-describedby={describedBy}
        aria-orientation="horizontal"
        aria-valuetext={intl.formatToPlainString(t.IMAGE_CROP_X_VALUE_TEXT, { leftValue, rightValue })}
        disabled={disabled}
        onFocus={() => setLastAxis('x')}
        value={toPercent(position.x, limit.x)}
        onChange={(event) => crop.moveTo({ x: fromPercent(event.target.valueAsNumber, limit.x), y: position.y })}
      />

      <input
        ref={yRef}
        type="range"
        tabIndex={axis === 'y' ? 0 : -1}
        aria-label={intl.string(t.IMAGE_CROP_Y_POSITION_A11Y_LABEL)}
        aria-describedby={describedBy}
        aria-orientation="vertical"
        aria-valuetext={intl.formatToPlainString(t.IMAGE_CROP_Y_VALUE_TEXT, { topValue, bottomValue })}
        disabled={disabled}
        onFocus={() => setLastAxis('y')}
        value={100 - toPercent(position.y, limit.y)}
        onChange={(event) => crop.moveTo({ x: position.x, y: fromPercent(100 - event.target.valueAsNumber, limit.y) })}
      />
    </HiddenVisually>
  );
};
