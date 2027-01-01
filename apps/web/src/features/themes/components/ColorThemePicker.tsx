import { intl, t } from '@discord/i18n';
import { Button, HeadingLevel, Stack } from 'discord-mana';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { openColorThemesPanel } from '@/features/themes/lib/themePreview';
import { ColorThemesTitle } from './ColorThemesTitle';
import { ColorThemeSwatches } from './ColorThemeSwatches';
import styles from './ColorThemePicker.module.css';

/** "Color Themes" in the settings. Without Nitro they can be tried out, but not kept. */
export const ColorThemePicker = () => {
  const isLocked = !useCanUseColorThemes();

  return (
    <HeadingLevel>
      <div className={isLocked ? styles.locked : undefined}>
        <Stack gap={24}>
          <Stack direction="horizontal" align="center" justify="space-between">
            <ColorThemesTitle isInSettings />

            {isLocked && (
              <Button
                variant="secondary"
                text={intl.string(t.USER_SETTINGS_APPEARANCE_PREVIEW_THEME_TITLE)}
                onClick={openColorThemesPanel}
              />
            )}
          </Stack>

          <ColorThemeSwatches isInSettings onPreview={openColorThemesPanel} />
        </Stack>
      </div>
    </HeadingLevel>
  );
};
