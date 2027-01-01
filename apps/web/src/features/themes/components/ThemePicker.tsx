import { getText, intl, t } from '@discord-react/intl';
import { appearance } from '@discord-react/settings';
import { COLOR_THEMES, EASTER_EGG_THEME, RAW_COLORS, Stack } from 'discord-mana';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { useEasterEgg } from '@/features/themes/hooks/useEasterEgg';
import { applyBaseTheme } from '@/features/themes/lib/clientTheme';
import { ColorThemeSwatch } from './ColorThemeSwatch';
import { CustomThemeSwatch } from './CustomThemeSwatch';
import { ThemeSwatch } from './ThemeSwatch';
import { ThemeSwatchGroup } from './ThemeSwatchGroup';
import styles from './ThemePicker.module.css';

const BASE_THEME_COLORS = {
  light: RAW_COLORS.WHITE,
  dark: RAW_COLORS.NEUTRAL_69,
  darker: RAW_COLORS.NEUTRAL_84,
  midnight: RAW_COLORS.BLACK,
};

export const ThemePicker = () => {
  const theme = appearance.use('theme');
  const { backgroundGradientPresetId, customUserThemeSettings } = appearance.use('clientTheme');

  const locked = !useCanUseColorThemes();
  const easterEgg = useEasterEgg();

  const hasCustomTheme = !locked && customUserThemeSettings !== undefined;
  const colorThemeId = locked || hasCustomTheme ? undefined : backgroundGradientPresetId;
  const hasBaseTheme = !hasCustomTheme && colorThemeId === undefined;
  const hasEasterEgg = colorThemeId === EASTER_EGG_THEME.id;

  return (
    <Stack gap={24}>
      <ThemeSwatchGroup title={intl.string(t.USER_SETTINGS_APPEARANCE_DEFAULT_THEMES_TITLE)}>
        {appearance.settings.theme.options.map(({ value, label }) => (
          <ThemeSwatch
            key={value}
            id={value}
            name={getText(label)}
            background={BASE_THEME_COLORS[value]}
            selected={hasBaseTheme && theme === value}
            className={styles.baseTheme}
            onSelect={() => applyBaseTheme(value)}
          />
        ))}
      </ThemeSwatchGroup>

      <ThemeSwatchGroup title={intl.string(t.USER_SETTINGS_APPEARANCE_GRADIENT_THEME_TITLE_REFRESH)}>
        <CustomThemeSwatch selected={hasCustomTheme} disabled={locked} />

        {COLOR_THEMES.map((colorTheme, index) => (
          <ColorThemeSwatch
            key={colorTheme.id}
            colorTheme={colorTheme}
            selected={colorThemeId === colorTheme.id}
            disabled={locked}
            onSelect={() => easterEgg.onTry(index)}
          />
        ))}

        {(easterEgg.found || hasEasterEgg) && (
          <ColorThemeSwatch
            colorTheme={EASTER_EGG_THEME}
            selected={hasEasterEgg}
            disabled={locked}
            className={styles.easterEgg}
          />
        )}
      </ThemeSwatchGroup>
    </Stack>
  );
};
