import { slider } from '@/features/settings/lib/nodes/define';
import type { SliderInput } from '@/features/settings/lib/nodes/types';
import type { ValueSource } from '@/features/settings/lib/values';
import { fromSliderValue, toSliderValue } from '@/shared/lib/volumeScale';

interface VolumeInput extends Omit<SliderInput, 'min' | 'max' | 'useValue' | 'setValue' | 'onChange'> {
  volume: ValueSource<number>;
  max?: number;

  /** It changes while the user drags, not once they let go. */
  isLive?: boolean;
}

/** A slider for how loud something is, in percent. */
export const volumeSlider = ({ volume, max = 100, isLive = false, ...input }: VolumeInput) => {
  const save = (value: number) => volume.setValue(fromSliderValue(value));

  return slider({
    min: 0,
    max,
    formatValue: (value) => `${value.toFixed(0)}%`,
    ...input,
    useValue: () => toSliderValue(volume.useValue()),
    ...(isLive ? { onChange: save } : { setValue: save }),
  });
};
