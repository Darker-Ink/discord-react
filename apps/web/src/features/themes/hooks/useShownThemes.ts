import { appearance } from '@discord/settings';
import { EASTER_EGG_THEME } from 'discord-mana';
import { useStore } from 'zustand';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { themePreviewStore } from '@/features/themes/lib/themePreview';

/** Which of the themes has the ring around it. */
export const useShownThemes = () => {
  const theme = appearance.use('theme');
  const isSynced = appearance.use('followedDevice') !== null;
  const { backgroundGradientPresetId, customUserThemeSettings } = appearance.use('clientTheme');
  const { presetId } = useStore(themePreviewStore);

  const isLocked = !useCanUseColorThemes();
  const hasCustomTheme = !isLocked && customUserThemeSettings !== undefined;
  const savedId = isLocked || hasCustomTheme ? undefined : backgroundGradientPresetId;
  const colorThemeId = presetId ?? savedId;
  const hasBaseTheme = !hasCustomTheme && colorThemeId === undefined;

  return {
    isLocked,
    hasCustomTheme,
    colorThemeId,
    hasEasterEgg: colorThemeId === EASTER_EGG_THEME.id,
    baseTheme: hasBaseTheme && !isSynced ? theme : undefined,
    isSystemTheme: hasBaseTheme && isSynced,
  };
};
