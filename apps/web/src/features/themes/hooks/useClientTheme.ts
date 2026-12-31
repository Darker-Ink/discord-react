import { useMemo } from 'react';
import { appearance } from '@discord-react/settings';
import { useStore } from 'zustand';
import { useNitroFeature } from '@/shared/hooks/useNitroFeature';
import { resolveClientTheme } from '@/features/themes/lib/clientTheme';
import { themeEditorStore } from '@/features/themes/lib/themeEditor';

/** The color theme or custom theme to show, which is the one in the editor while that's open. */
export const useClientTheme = () => {
  const allowed = useNitroFeature('clientThemes');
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
