import { intl, t } from '@discord-react/intl';
import { useState } from 'react';
import {
  Button,
  CustomColorPicker,
  MinusIcon,
  PlusMediumIcon,
  Stack,
  int2hex,
  turnHue,
  type ButtonProps,
} from 'discord-mana';
import { DEFAULT_COLOR } from '@/features/themes/lib/clientTheme';
import { GradientBar } from './GradientBar';
import styles from './ThemeColors.module.css';

interface ThemeColorsProps {
  colors: string[];
  onChange: (colors: string[]) => void;
}

const MAX_COLORS = 5;

export const ThemeColors = ({ colors, onChange }: ThemeColorsProps) => {
  const [picked, setPicked] = useState(0);
  // A random theme can have fewer colors.
  const index = Math.min(picked, colors.length - 1);
  const hasGradient = colors.length > 1;

  const changeColor = (color: number) => onChange(colors.with(index, int2hex(color)));

  const addColor = () => {
    onChange([...colors, turnHue(colors.at(-1) ?? DEFAULT_COLOR, 15)]);
    setPicked(colors.length);
  };

  const removeColor = () => {
    onChange(colors.toSpliced(index, 1));
    setPicked(Math.max(index - 1, 0));
  };

  const buttonProps: ButtonProps = { variant: 'secondary', size: 'md', fullWidth: true };

  return (
    <Stack gap={8}>
      {hasGradient && <GradientBar colors={colors} selected={index} onSelect={setPicked} />}

      <CustomColorPicker
        key={index}
        value={colors[index]}
        onChange={changeColor}
        showEyeDropper
        wrapperComponentType="div"
        className={styles.picker}
      />

      {hasGradient && <Button {...buttonProps} icon={MinusIcon} text={intl.string(t.REMOVE)} onClick={removeColor} />}

      {colors.length < MAX_COLORS && (
        <Button
          {...buttonProps}
          icon={PlusMediumIcon}
          text={intl.string(t.CUSTOM_THEME_ADD_COLOR_TITLE_CASE)}
          onClick={addColor}
        />
      )}
    </Stack>
  );
};
