import { appearance } from '@discord-react/settings';
import { COLOR_THEMES, EASTER_EGG_THEME, Stack, tokens } from 'discord-mana';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { useEasterEgg } from '@/features/themes/hooks/useEasterEgg';
import { applyBaseTheme } from '@/features/themes/lib/clientTheme';
import { ColorThemeSwatch } from './ColorThemeSwatch';
import { CustomThemeSwatch } from './CustomThemeSwatch';
import { ThemeSwatch } from './ThemeSwatch';
import { ThemeSwatchGroup } from './ThemeSwatchGroup';
import styles from './ThemePicker.module.css';

const { WHITE, PRIMARY_600, PLUM_20, BLACK } = tokens.unsafe_rawColors;

const BASE_THEME_COLORS = {
  light: WHITE.css,
  dark: PRIMARY_600.css,
  darker: PLUM_20.css,
  midnight: BLACK.css,
};

/** Discord's base themes and color themes, and the way to the custom theme editor. */
export const ThemePicker = () => {
  const theme = appearance.use('theme');
  const { backgroundGradientPresetId, customUserThemeSettings } = appearance.use('clientTheme');

  const locked = !useNitroFeature('clientThemes');
  const easterEgg = useEasterEgg();

  const hasCustomTheme = !locked && customUserThemeSettings !== undefined;
  const colorThemeId = locked || hasCustomTheme ? undefined : backgroundGradientPresetId;
  const hasBaseTheme = !hasCustomTheme && colorThemeId === undefined;
  const hasEasterEgg = colorThemeId === EASTER_EGG_THEME.id;

  return (
    <Stack gap={24}>
      <ThemeSwatchGroup title="Default Themes">
        {appearance.settings.theme.options.map(({ value, label }) => (
          <ThemeSwatch
            key={value}
            id={value}
            name={label}
            background={BASE_THEME_COLORS[value]}
            selected={hasBaseTheme && theme === value}
            className={styles.baseTheme}
            onSelect={() => applyBaseTheme(value)}
          />
        ))}
      </ThemeSwatchGroup>

      <ThemeSwatchGroup title="Color Themes">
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
