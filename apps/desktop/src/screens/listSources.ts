import type { ScreenSource } from '@discord/core';
import { BrowserWindow, desktopCapturer, type DesktopCapturerSource, type NativeImage } from 'electron';

/** As large as they're shown. */
const PREVIEW_SIZE = { width: 447, height: 251 };
const PREVIEW_QUALITY = 80;

/** PNGs of whole screens are too large to send them every second. */
const toPreview = (image: NativeImage) => {
  return `data:image/jpeg;base64,${image.toJPEG(PREVIEW_QUALITY).toString('base64')}`;
};

/** `window:<id>:<number>`. The number depends on who asks. */
const getWindowId = (id: string) => id.split(':')[1];

const toSource = ({ id, name, thumbnail, appIcon }: DesktopCapturerSource): ScreenSource => ({
  id,
  kind: id.startsWith('screen:') ? 'screen' : 'window',
  name,
  preview: thumbnail.isEmpty() ? '' : toPreview(thumbnail),
  icon: appIcon && !appIcon.isEmpty() ? appIcon.toDataURL() : null,
});

/** Everything that can be shared. Nobody looks for the app itself, so its own windows are last. */
export const listSources = async () => {
  const ownIds = new Set(BrowserWindow.getAllWindows().map((window) => getWindowId(window.getMediaSourceId())));

  const sources = await desktopCapturer.getSources({
    types: ['screen', 'window'],
    thumbnailSize: PREVIEW_SIZE,
    fetchWindowIcons: true,
  });

  const getRank = ({ id, kind }: ScreenSource) => (kind === 'screen' ? 0 : ownIds.has(getWindowId(id)) ? 2 : 1);

  return sources.map(toSource).sort((a, b) => getRank(a) - getRank(b));
};
