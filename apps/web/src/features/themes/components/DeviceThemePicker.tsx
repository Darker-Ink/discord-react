import { getText, intl, t } from '@discord/i18n';
import { appearance } from '@discord/settings';
import { COLOR_THEMES, Heading, HeadingLevel, isThemeLight, Stack } from 'discord-mana';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { setDeviceTheme, type DeviceMode } from '@/features/themes/lib/deviceTheme';
import { SwatchGroup } from '@/shared/components/Swatches';
import { BaseThemeSwatch } from './BaseThemeSwatch';
import { ColorThemeSwatch } from './ColorThemeSwatch';
import styles from './DeviceThemePicker.module.css';

const isInMode = (mode: DeviceMode) => (theme: { theme: string }) => (theme.theme === 'light') === (mode === 'light');

interface ModeProps {
  mode: DeviceMode;
  title: string;
}

const Mode = ({ mode, title }: ModeProps) => {
  const { theme, presetId } = appearance.use('deviceThemes')[mode];
  const canUseColorThemes = useCanUseColorThemes();
  const shownId = canUseColorThemes ? presetId : undefined;

  const baseThemes = appearance.settings.theme.options.filter(
    ({ value }) => isThemeLight(value) === (mode === 'light'),
  );

  return (
    <Stack gap={16}>
      <Heading variant="heading-sm/semibold" color="text-default">
        {title}
      </Heading>

      <SwatchGroup label={title}>
        {baseThemes.map(({ value, label }) => (
          <BaseThemeSwatch
            key={value}
            theme={value}
            name={getText(label)}
            selected={shownId === undefined && theme === value}
            onSelect={() => setDeviceTheme(mode, { theme: value })}
          />
        ))}

        {canUseColorThemes &&
          COLOR_THEMES.filter(isInMode(mode)).map((colorTheme) => (
            <ColorThemeSwatch
              key={colorTheme.id}
              colorTheme={colorTheme}
              selected={shownId === colorTheme.id}
              onSelect={() => setDeviceTheme(mode, { theme: colorTheme.theme, presetId: colorTheme.id })}
            />
          ))}
      </SwatchGroup>
    </Stack>
  );
};

/** One theme for when the device is light, and one for when it's dark. */
export const DeviceThemePicker = () => (
  <HeadingLevel>
    <div className={styles.modes}>
      <Mode mode="light" title={intl.string(t.MOBILE_LIGHT_MODE_THEME)} />
      <Mode mode="dark" title={intl.string(t.MOBILE_DARK_MODE_THEME)} />
    </div>
  </HeadingLevel>
);
