export { PopoutWindow } from './components/PopoutWindow';
export { PopoutWindowHost } from './components/PopoutWindowHost';

export {
  closePopoutWindow,
  focusPopoutWindow,
  getPopoutChannelId,
  isPopoutWindowOpen,
  openPopoutWindow,
  setPopoutWindowOnTop,
  startPopoutWindows,
  usePopoutWindow,
  usePopoutWindows,
  watchWindows,
} from './lib/popoutWindows';

export type { OpenPopoutWindow, PopoutWindowOptions } from './lib/types';
