import type { KeyboardEvent } from 'react';
import { HiddenVisually } from 'discord-mana';
import type { CropLayout, Point } from './geometry';
import type { ImageCrop } from './useImageCrop';

const STEP = 4;
const BIG_STEP = 40;

const DIRECTIONS: Record<string, Point> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

/** From 0 (all the way to the left or top) to 100. */
const toPercent = (position: number, limit: number) => (limit > 0 ? Math.round(50 + (position / limit) * 50) : 50);

const fromPercent = (percent: number, limit: number) => ((percent - 50) / 50) * limit;

interface CropPositionInputsProps {
  crop: ImageCrop;
  layout: CropLayout;
  disabled: boolean;
}

/** Two sliders that only the keyboard and screen readers get to see, to move the image without a mouse. */
export const CropPositionInputs = ({ crop, layout, disabled }: CropPositionInputsProps) => {
  const { position, limit } = layout;

  const handleKeyDown = (event: KeyboardEvent) => {
    const direction = DIRECTIONS[event.key];

    if (!direction) {
      return;
    }

    const distance = event.shiftKey ? BIG_STEP : STEP;

    event.preventDefault();
    crop.moveTo({ x: position.x + direction.x * distance, y: position.y + direction.y * distance });
  };

  return (
    <HiddenVisually onKeyDown={handleKeyDown}>
      <input
        type="range"
        aria-label="Horizontal crop position"
        disabled={disabled || limit.x === 0}
        value={toPercent(position.x, limit.x)}
        onChange={(event) => crop.moveTo({ x: fromPercent(event.target.valueAsNumber, limit.x), y: position.y })}
      />

      <input
        type="range"
        aria-label="Vertical crop position"
        aria-orientation="vertical"
        disabled={disabled || limit.y === 0}
        value={toPercent(position.y, limit.y)}
        onChange={(event) => crop.moveTo({ x: position.x, y: fromPercent(event.target.valueAsNumber, limit.y) })}
      />
    </HiddenVisually>
  );
};
