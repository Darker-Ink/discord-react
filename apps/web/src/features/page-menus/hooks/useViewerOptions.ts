import type { MediaViewerMoreMenuOptions } from 'discord-mana';
import { useMemo } from 'react';
import { writeImage } from '@/features/page-menus/lib/images';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';

/** The menu of a picture that's shown large. Only the desktop app copies pictures. */
export const useViewerOptions = (): MediaViewerMoreMenuOptions => {
  const developerMode = useDeveloperMode();

  return useMemo(
    () => ({ developerMode, onCopyImage: window.desktop && ((_item, url) => writeImage(url)) }),
    [developerMode],
  );
};
