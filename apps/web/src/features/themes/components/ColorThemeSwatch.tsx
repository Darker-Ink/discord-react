import { getColorThemeGradient, isThemeDark, type ColorTheme } from 'discord-mana';
import { getColorThemeName } from '@/features/themes/lib/colorThemeNames';
import { ThemeSwatch } from './ThemeSwatch';

interface ColorThemeSwatchProps {
  colorTheme: ColorTheme;
  selected: boolean;
  className?: string;
  describedBy?: string;
  onSelect: () => void;
}

export const ColorThemeSwatch = ({ colorTheme, ...props }: ColorThemeSwatchProps) => {
  const shade = isThemeDark(colorTheme.theme) ? 'var(--opacity-black-20)' : 'var(--opacity-white-48)';

  return (
    <ThemeSwatch
      {...props}
      id={String(colorTheme.id)}
      name={getColorThemeName(colorTheme)}
      background={`linear-gradient(${shade}, ${shade}), ${getColorThemeGradient(colorTheme)}`}
    />
  );
};
