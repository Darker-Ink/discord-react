import { useStore } from 'zustand';
import { createStore } from 'zustand/vanilla';
import { client } from '@/shared/lib/client';
import { copyStyles } from './copyStyles';
import { getSavedPlace, savePlace } from './savedPlaces';
import type { OpenPopoutWindow, PopoutWindowOptions } from './types';

/** In milliseconds. */
const SAVE_DELAY = 150;

const store = createStore<Record<string, OpenPopoutWindow>>(() => ({}));

const change = (key: string, changes: Partial<OpenPopoutWindow>) => {
  const open = store.getState()[key];

  if (open) {
    store.setState({ [key]: { ...open, ...changes } });
  }
};

const save = ({ key, view }: OpenPopoutWindow) => savePlace(key, view, store.getState()[key]?.isOnTop ?? false);

/** An empty page. Without the doctype, browsers would show it the way they did in the nineties. */
const writePage = ({ document: page }: Window) => {
  page.open();
  page.write('<!doctype html><html><head><title></title></head><body><div id="root"></div></body></html>');
  page.close();

  return page.getElementById('root');
};

/** Follows a new window until it's closed, by whoever. */
const startWindow = (open: OpenPopoutWindow) => {
  const { key, view } = open;
  const root = writePage(view);
  const styles = copyStyles(view.document);
  let timer: ReturnType<typeof setTimeout> | undefined;

  view.addEventListener('resize', () => {
    clearTimeout(timer);
    timer = setTimeout(() => save(open), SAVE_DELAY);
  });

  view.addEventListener('pagehide', () => {
    clearTimeout(timer);
    save(open);
    styles.stop();

    store.setState(({ [key]: _closed, ...others }) => others, true);

    // It's still there when it was only reloaded, and then without anything in it.
    setTimeout(() => view.close(), 100);
  });

  void styles.isReady.then(() => change(key, { root }));
};

const getFeatures = (place: Record<string, number | undefined>) => {
  const sizes = Object.entries(place).flatMap(([name, value]) => (value === undefined ? [] : [`${name}=${value}`]));

  return ['popup', ...sizes].join(',');
};

export const focusPopoutWindow = (key: string) => {
  store.getState()[key]?.view.focus();
  window.desktop?.window.focus(key);
};

/** In front of other apps, or not anymore. Only the desktop app can do this. */
export const setPopoutWindowOnTop = (key: string, isOnTop: boolean) => {
  window.desktop?.window.setOnTop(isOnTop, key);
  change(key, { isOnTop });
};

/** Opens a window with a part of the app in it, or brings it to the front. Browsers only allow it after a click. */
export const openPopoutWindow = ({ key, kind, channelId, width, height, render }: PopoutWindowOptions) => {
  if (store.getState()[key]) {
    focusPopoutWindow(key);

    return;
  }

  const place = getSavedPlace(key);

  const features = getFeatures({
    width: place?.width || width,
    height: place?.height || height,
    left: place?.x,
    top: place?.y,
  });

  window.desktop?.window.allowPopout(key);

  const view = window.open('about:blank', key, features);

  if (!view) {
    return;
  }

  const open: OpenPopoutWindow = { key, kind, channelId, render, view, root: null, isOnTop: false };

  store.setState({ [key]: open });
  startWindow(open);
  view.focus();

  if (place?.isOnTop) {
    setPopoutWindowOnTop(key, true);
  }
};

export const closePopoutWindow = (key: string) => store.getState()[key]?.view.close();

const closeAll = () => Object.keys(store.getState()).forEach(closePopoutWindow);

/** They can't go on without the app. Call it once. */
export const startPopoutWindows = () => {
  window.addEventListener('pagehide', closeAll);
  client.subscribe('LOGOUT', closeAll);
};

export const isPopoutWindowOpen = (key: string) => key in store.getState();

/** Undefined for the app's own window. */
export const getPopoutChannelId = (view: Window) =>
  Object.values(store.getState()).find((open) => open.view === view)?.channelId;

export const usePopoutWindows = () => useStore(store);

/** Undefined while it isn't open. */
export const usePopoutWindow = (key: string): OpenPopoutWindow | undefined =>
  useStore(store, (windows) => windows[key]);

/**
 * Runs for the app's own window and for each one that it opens, with a signal for when that one closes: for keys, which
 * every window only gets itself.
 */
export const watchWindows = (start: (view: Window, signal: AbortSignal) => void) => {
  const controllers = new Map<Window, AbortController>();
  const controller = new AbortController();

  const update = () => {
    const views = Object.values(store.getState()).flatMap(({ view, root }) => (root ? [view] : []));

    for (const view of views.filter((other) => !controllers.has(other))) {
      const own = new AbortController();

      controllers.set(view, own);
      start(view, own.signal);
    }

    for (const [view, own] of controllers) {
      if (!views.includes(view)) {
        own.abort();
        controllers.delete(view);
      }
    }
  };

  start(window, controller.signal);
  update();

  const stop = store.subscribe(update);

  return () => {
    stop();
    controller.abort();
    controllers.forEach((own) => own.abort());
  };
};
