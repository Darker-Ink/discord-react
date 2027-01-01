import { Globals } from '@react-spring/web';
import type { ToastAppContext } from '../Toast/toastStore';

// The app's other windows, which it renders into, and what each of them is.
const windows = new Map<Window, ToastAppContext>();

// Animations run on the frames of whichever window draws first: a hidden one draws none.
const requestFrame = (callback: FrameRequestCallback) => {
  const frames = new Map<Window, number>();
  const run = (time: number) => {
    for (const [view, frame] of frames) view.cancelAnimationFrame(frame);
    callback(time);
  };
  for (const view of [window, ...windows.keys()]) frames.set(view, view.requestAnimationFrame(run));
  return 0;
};

export const addWindow = (view: Window, appContext: ToastAppContext) => {
  if (windows.size === 0) Globals.assign({ requestAnimationFrame: requestFrame });
  windows.set(view, appContext);
  return () => {
    windows.delete(view);
  };
};

// Which window the user is in. New modals and toasts open there.
export const getCurrentAppContext = (): ToastAppContext => {
  for (const [view, appContext] of windows) if (!view.closed && view.document.hasFocus()) return appContext;
  return 'APP';
};
