import type { ScreenSource } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useEffect, useState } from 'react';

const REFRESH_DELAY = 1000;

/** Electron's own names are in English. */
const translateName = ({ kind, name, ...source }: ScreenSource): ScreenSource => {
  const index = /^Screen (\d+)$/.exec(name)?.[1];

  const getName = () => {
    if (kind === 'window') {
      return name;
    }

    return index
      ? intl.formatToPlainString(t.GO_LIVE_MODAL_SCREEN_INDEX, { index: Number(index) })
      : intl.string(t.GO_LIVE_MODAL_SCREEN);
  };

  return { ...source, kind, name: getName() };
};

interface ScreenSources {
  /** Null until they're there. */
  sources: ScreenSource[] | null;

  /** The system lets the app see them. */
  hasAccess: boolean;
}

/** The screens and windows that can be shared, with pictures of what they show now. */
export const useScreenSources = (isShown: boolean): ScreenSources => {
  const [state, setState] = useState<ScreenSources>({ sources: null, hasAccess: true });

  useEffect(() => {
    const screens = window.desktop?.screens;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isStopped = false;

    const load = async () => {
      // The list comes even if something went wrong this time.
      const sources = await screens?.list().catch(() => null);
      const hasAccess = (await screens?.hasAccess()) ?? true;

      if (!isStopped) {
        setState((previous) => ({ sources: sources?.map(translateName) ?? previous.sources, hasAccess }));
        timer = setTimeout(() => void load(), REFRESH_DELAY);
      }
    };

    if (isShown && screens && !screens.hasSystemPicker) {
      void load();
    }

    return () => {
      isStopped = true;
      clearTimeout(timer);
    };
  }, [isShown]);

  return state;
};
