import { intl, t } from '@discord/i18n';
import { Stack } from 'discord-mana';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { closeThemePanel, resetThemePreview } from '@/features/themes/lib/themePreview';
import { CustomizePanel } from '@/shared/components/CustomizePanel';
import { BaseThemeSwatches } from './BaseThemeSwatches';
import { ColorThemesTitle } from './ColorThemesTitle';
import { ColorThemeSwatches } from './ColorThemeSwatches';

const SWATCH_SIZE = 60;

/** Shows the themes next to the app, so it can be seen what each one does. */
export const ColorThemesPanel = () => {
  const isLocked = !useCanUseColorThemes();

  return (
    <CustomizePanel
      title={intl.string(t.CLIENT_THEMES_EDITOR_HEADER)}
      isPreview={isLocked}
      settingsKey="appearance_theme_category"
      onClose={closeThemePanel}
      onClickOutside={resetThemePreview}
    >
      {!isLocked && <BaseThemeSwatches size={SWATCH_SIZE} />}

      <Stack gap={16}>
        <ColorThemesTitle />
        <ColorThemeSwatches size={SWATCH_SIZE} />
      </Stack>
    </CustomizePanel>
  );
};
