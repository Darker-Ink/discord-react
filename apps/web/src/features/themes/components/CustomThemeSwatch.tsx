import { intl, t } from '@discord-react/intl';
import { appearance } from '@discord-react/settings';
import { PaintPaletteIcon, getCustomThemeGradient, isThemeLight, useThemeContext } from 'discord-mana';
import { openThemeEditor } from '@/features/themes/lib/themeEditor';
import { ThemeSwatch } from './ThemeSwatch';
import styles from './CustomThemeSwatch.module.css';

interface CustomThemeSwatchProps {
  selected: boolean;
  disabled: boolean;
}

/** Opens the editor. */
export const CustomThemeSwatch = ({ selected, disabled }: CustomThemeSwatchProps) => {
  const { theme } = useThemeContext();
  const current = appearance.use('clientTheme').customUserThemeSettings;
  const last = appearance.use('lastCustomTheme');
  const customTheme = current ?? last;

  const shade = isThemeLight(theme) ? 'var(--background-mod-subtle)' : 'var(--opacity-black-40)';

  const background = customTheme
    ? `linear-gradient(${shade}, ${shade}), ${getCustomThemeGradient(customTheme)}`
    : undefined;

  return (
    <ThemeSwatch
      id="custom"
      name={intl.string(t.CUSTOM_THEME_OPTION_TOOLTIP)}
      background={background}
      selected={selected}
      disabled={disabled}
      className={styles.swatch}
      onSelect={openThemeEditor}
    >
      <PaintPaletteIcon className={styles.icon} color={customTheme ? 'white' : undefined} />
    </ThemeSwatch>
  );
};
