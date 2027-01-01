import { getText, intl, t } from '@discord/i18n';
import { appearance } from '@discord/settings';
import { RefreshIcon, ThemeProvider } from 'discord-mana';
import { useShownThemes } from '@/features/themes/hooks/useShownThemes';
import { applyBaseTheme } from '@/features/themes/lib/clientTheme';
import { followDevice, useDeviceMode } from '@/features/themes/lib/deviceTheme';
import { SwatchGroup } from '@/shared/components/Swatches';
import { BaseThemeSwatch } from './BaseThemeSwatch';
import styles from './BaseThemeSwatches.module.css';

interface BaseThemeSwatchesProps {
  size?: number;
}

export const BaseThemeSwatches = ({ size }: BaseThemeSwatchesProps) => {
  const { baseTheme, isSystemTheme } = useShownThemes();
  const systemTheme = appearance.use('deviceThemes')[useDeviceMode()].theme;

  return (
    <SwatchGroup label={intl.string(t.USER_SETTINGS_APPEARANCE_DEFAULT_THEMES_TITLE)} size={size}>
      {appearance.settings.theme.options.map(({ value, label }) => (
        <BaseThemeSwatch
          key={value}
          theme={value}
          name={getText(label)}
          selected={baseTheme === value}
          onSelect={() => applyBaseTheme(value)}
        />
      ))}

      <BaseThemeSwatch
        id="system"
        theme={systemTheme}
        name={intl.string(t.THEME_SYSTEM)}
        selected={isSystemTheme}
        onSelect={followDevice}
      >
        <ThemeProvider theme={systemTheme}>
          {(className) => (
            <span className={className}>
              <RefreshIcon className={styles.system} />
            </span>
          )}
        </ThemeProvider>
      </BaseThemeSwatch>
    </SwatchGroup>
  );
};
