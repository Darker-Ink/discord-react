import { ColorPicker, CustomColorButton, CustomColorPicker, DefaultColorButton, Popout } from 'discord-mana';
import styles from './FolderColorPicker.module.css';

/** Discord's blurple, for folders without a color. */
const DEFAULT_COLOR = 0x5865f2;

const COLORS = [
  0x1abc9c, 0x2ecc71, 0x3498db, 0x9b59b6, 0xe91e63, 0xf1c40f, 0xe67e22, 0xe74c3c, 0x95a5a6, 0x607d8b, 0x11806a,
  0x1f8b4c, 0x206694, 0x71368a, 0xad1457, 0xc27c0e, 0xa84300, 0x992d22, 0x979c9f, 0x546e7a,
];

interface FolderColorPickerProps {
  /** Null for the default one. */
  value: number | null;

  onChange: (color: number | null) => void;
}

export const FolderColorPicker = ({ value, onChange }: FolderColorPickerProps) => {
  const color = value ?? DEFAULT_COLOR;
  const isPreset = color === DEFAULT_COLOR || COLORS.includes(color);
  const handleChange = (next: number) => onChange(next === DEFAULT_COLOR ? null : next);

  return (
    <div className={styles.picker}>
      <ColorPicker
        defaultColor={DEFAULT_COLOR}
        customColor={isPreset ? null : color}
        colors={COLORS}
        value={color}
        onChange={(next) => handleChange(next as number)}
        allowBlackCustomColor
        renderDefaultButton={(props) => <DefaultColorButton {...props} />}
        renderCustomButton={(props) => (
          <Popout
            position="bottom"
            renderPopout={() => <CustomColorPicker value={color} eagerUpdate onChange={handleChange} />}
          >
            {(popoutProps) => (
              <div {...popoutProps}>
                <CustomColorButton {...props} aria-label="Custom color" />
              </div>
            )}
          </Popout>
        )}
      />
    </div>
  );
};
