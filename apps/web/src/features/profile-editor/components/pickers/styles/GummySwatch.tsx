import { getGummyHue, getGummyPalette } from 'discord-mana';
import { useState } from 'react';
import { DropperSwatch } from './DropperSwatch';
import { HueSlider } from './HueSlider';

interface GummySwatchProps {
  colors: number[];
  isCustom: boolean;
  onChange: (colors: number[]) => void;
}

/** One hue makes all four colors. */
export const GummySwatch = ({ colors, isCustom, onChange }: GummySwatchProps) => {
  const [hue, setHue] = useState<number | null>(null);

  const change = (newHue: number) => {
    setHue(newHue);
    onChange(getGummyPalette(newHue));
  };

  return (
    <DropperSwatch
      colors={colors}
      isCustom={isCustom}
      renderPicker={(close) => (
        <HueSlider hue={isCustom && hue !== null ? hue : getGummyHue(colors)} onChange={change} onConfirm={close} />
      )}
    />
  );
};
