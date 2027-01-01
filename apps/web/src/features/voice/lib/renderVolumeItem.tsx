import { MenuControlItem, MenuSliderControl } from 'discord-mana';
import { fromSliderValue, toSliderValue } from '@/shared/lib/volumeScale';

interface VolumeItemOptions {
  id: string;
  label: string;

  /** In percent. */
  volume: number;

  /** What the slider goes up to, in percent. */
  max?: number;

  onChange: (volume: number) => void;
}

/** A slider in a menu. Menus read their children, so it can't be a component. */
export const renderVolumeItem = ({ id, label, volume, max = 100, onChange }: VolumeItemOptions) => (
  <MenuControlItem
    id={id}
    label={label}
    interactive={false}
    control={(props, ref) => (
      <MenuSliderControl
        {...props}
        ref={ref}
        value={Math.min(toSliderValue(volume), max)}
        maxValue={max}
        onChange={(value) => onChange(fromSliderValue(value))}
        aria-label={label}
      />
    )}
  />
);
