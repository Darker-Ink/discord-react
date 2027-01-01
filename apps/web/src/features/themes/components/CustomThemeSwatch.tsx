import { intl, t } from '@discord/i18n';
import { appearance } from '@discord/settings';
import { PaintPaletteIcon, getCustomThemeGradient, isThemeLight, useThemeContext } from 'discord-mana';
import { ThemeSwatch } from './ThemeSwatch';
import styles from './CustomThemeSwatch.module.css';

interface CustomThemeSwatchProps {
  selected: boolean;
  describedBy?: string;
  onSelect: () => void;
}

/** Opens the editor. */
export const CustomThemeSwatch = ({ selected, describedBy, onSelect }: CustomThemeSwatchProps) => {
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
      describedBy={describedBy}
      isAlwaysClickable
      className={styles.swatch}
      onSelect={onSelect}
    >
      <PaintPaletteIcon className={styles.icon} color={customTheme ? 'white' : undefined} />
    </ThemeSwatch>
  );
};
