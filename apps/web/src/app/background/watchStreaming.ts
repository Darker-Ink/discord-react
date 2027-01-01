import { streamerMode } from '@discord/settings';
import { isStreamerModeHiding } from '@/shared/lib/streamerMode';

/** Turns streamer mode on and off with OBS, and hides the window from recordings. Only the desktop app can. */
export const startWatchingStreaming = () => {
  const streaming = window.desktop?.streaming;

  if (!streaming) {
    return;
  }

  const hideWindow = () => streaming.hideWindow(isStreamerModeHiding('hidesWindow'));

  streaming.onChange((isStreaming) => streamerMode.set('isOn', isStreaming));
  streamerMode.subscribe('isAutomatic', streaming.watch);
  streamerMode.subscribe('isOn', hideWindow);
  streamerMode.subscribe('hidesWindow', hideWindow);

  streaming.watch(streamerMode.get('isAutomatic'));
  hideWindow();
};
