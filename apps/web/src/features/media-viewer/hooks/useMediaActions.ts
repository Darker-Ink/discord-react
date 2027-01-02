import type { Message } from '@discord/core';
import { useMemo } from 'react';
import type { MediaViewerActions } from 'discord-mana';
import { forwardMedia } from '@/features/media-viewer/lib/forwardMedia';
import { canForward } from '@/features/messages/lib/canForward';
import { canSaveImage, saveImage, writeImage } from '@/features/page-menus';
import { useDeveloperMode } from '@/shared/hooks/useDeveloperMode';

/** Only the desktop app copies and saves pictures, like Discord's. */
const DESKTOP_ACTIONS: MediaViewerActions = {
  onCopyImage: (_item, url) => writeImage(url),
  onSaveImage: saveImage,
  canSaveImage,
};

/** What can be done with a picture or video that's shown large. */
export const useMediaActions = (): MediaViewerActions => {
  const developerMode = useDeveloperMode();

  return useMemo(
    () => ({
      developerMode,
      onForward: forwardMedia,
      canForward: (message) => canForward(message as Message),
      ...(window.desktop && DESKTOP_ACTIONS),
    }),
    [developerMode],
  );
};
