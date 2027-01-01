import { getReadableColor, tokens, useImagePalette, useThemeContext, useToken } from 'discord-mana';
import { useMemo } from 'react';
import { getLauncherIconURL } from '@/features/app-launcher/lib/getLauncherIconURL';
import type { LauncherApp } from '@/features/app-launcher/lib/types';

const ICON_SIZE = 84;
const HEADER_CONTRAST = 5;
const HEADER_SATURATION = 0.6;

/** As CSS variables: the color of the app's icon, and how it changes for a header with text. */
export const useAppColors = (app: LauncherApp) => {
  const isLight = useThemeContext().theme === 'light';
  const fallback = useToken(tokens.colors.BACKGROUND_BASE_LOW).hex();
  const [color] = useImagePalette(getLauncherIconURL(app, ICON_SIZE), fallback);

  return useMemo(
    () => ({
      '--app-color': color,

      '--app-header-color': getReadableColor(
        color,
        isLight ? '#000000' : '#ffffff',
        HEADER_CONTRAST,
        HEADER_SATURATION,
      ),

      '--app-header-brightness': isLight ? 1.4 : 0.6,
    }),
    [color, isLight],
  );
};
