import { CustomColorPicker } from 'discord-mana';
import { DropperSwatch } from './DropperSwatch';

interface CustomSwatchProps {
  color: number;
  isCustom: boolean;
  onChange: (color: number) => void;
}

/** Any one color. */
export const CustomSwatch = ({ color, isCustom, onChange }: CustomSwatchProps) => (
  <DropperSwatch
    colors={[color]}
    isCustom={isCustom}
    renderPicker={() => <CustomColorPicker eagerUpdate value={color} onChange={onChange} />}
  />
);
