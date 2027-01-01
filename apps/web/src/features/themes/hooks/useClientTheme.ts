import { appearance } from '@discord/settings';
import { getColorTheme } from 'discord-mana';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { resolveClientTheme } from '@/features/themes/lib/clientTheme';
import { themePreviewStore } from '@/features/themes/lib/themePreview';

/** The color or custom theme to show. While one is tried out, that's the one. */
export const useClientTheme = () => {
  const allowed = useCanUseColorThemes();
  const theme = appearance.use('theme');
  const settings = appearance.use('clientTheme');
  const { draft, presetId } = useStore(themePreviewStore);

  return useMemo(() => {
    const preview = draft ?? (presetId === null ? undefined : getColorTheme(presetId));

    return preview ?? (allowed ? resolveClientTheme(theme, settings) : null);
  }, [allowed, theme, settings, draft, presetId]);
};
