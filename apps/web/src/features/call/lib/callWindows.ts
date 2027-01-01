import { useRenderWindow } from 'discord-mana';
import { closePopoutWindow, isPopoutWindowOpen, usePopoutWindow, usePopoutWindows } from '@/features/popout-windows';

/** There's only one: the user can't be in two calls. */
export const CALL_WINDOW = 'call';

const TILE_WINDOW = 'call-tile';

export const getTileWindow = (channelId: string, participantId: string) =>
  `${TILE_WINDOW}_${channelId}_${participantId}`;

export const closeCallPopout = () => closePopoutWindow(CALL_WINDOW);

/** Whether the user's call is in its own window. */
export const isCallPoppedOut = () => isPopoutWindowOpen(CALL_WINDOW);

export const useIsCallPoppedOut = () => usePopoutWindow(CALL_WINDOW) !== undefined;

/** Who isn't shown in the call anymore, because they have their own window. */
export const usePoppedOutIds = (channelId: string | null): ReadonlySet<string> => {
  const start = getTileWindow(channelId ?? '', '');
  const keys = Object.keys(usePopoutWindows()).filter((key) => key.startsWith(start));

  return new Set(keys.map((key) => key.slice(start.length)));
};

/** Whether the component is in a window of its own, and not in the app's. */
export const useIsInPopout = () => useRenderWindow() !== window;
