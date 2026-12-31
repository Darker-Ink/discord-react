import { useMemo } from 'react';
import { appearance } from '@discord-react/settings';
import { useStore } from 'zustand';
import { useCanUseColorThemes } from '@/features/themes/hooks/useCanUseColorThemes';
import { resolveClientTheme } from '@/features/themes/lib/clientTheme';
import { themeEditorStore } from '@/features/themes/lib/themeEditor';

/** The color or custom theme to show. While the editor is open, that's its draft. */
export const useClientTheme = () => {
  const allowed = useCanUseColorThemes();
  const theme = appearance.use('theme');
  const settings = appearance.use('clientTheme');
  const draft = useStore(themeEditorStore, (state) => state.draft);

  return useMemo(() => {
    if (draft) {
      return draft;
    }

    return allowed ? resolveClientTheme(theme, settings) : null;
  }, [allowed, theme, settings, draft]);
};
