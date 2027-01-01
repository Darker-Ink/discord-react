import type { ScreenChoice } from '@discord/core';
import {
  desktopCapturer,
  session,
  shell,
  systemPreferences,
  type DisplayMediaRequestHandlerHandlerRequest,
} from 'electron';
import { isAppUrl } from '@desktop/appUrl';
import { handle, listen } from '@desktop/ipc';
import { SCREEN_CHANNELS } from './channels';
import { listSources } from './listSources';

const MAC_SETTINGS = 'x-apple.systempreferences:com.apple.preference.security?Privacy_ScreenCapture';

/** The page asks right after the user chose, so an older choice was for something that never came. */
const CHOICE_LIFETIME = 10_000;

/** The system only lets apps hear everything that's played on Windows. */
const canHearSystem = process.platform === 'win32';

let choice: { value: ScreenChoice; madeAt: number } | null = null;

const takeChoice = () => {
  const taken = choice;

  choice = null;

  return taken && Date.now() - taken.madeAt < CHOICE_LIFETIME ? taken.value : null;
};

const findVideo = async (chosen: ScreenChoice) => {
  if ('id' in chosen) {
    return { id: chosen.id, name: '' };
  }

  // The system shows its own window for this, and only returns what was picked there.
  const [source] = await desktopCapturer.getSources({
    types: [chosen.picks],
    thumbnailSize: { width: 0, height: 0 },
  });

  return source;
};

/** Only the app's own page, not what's embedded in it. */
const isFromApp = ({ frame }: DisplayMediaRequestHandlerHandlerRequest) => {
  return frame !== null && frame.parent === null && isAppUrl(frame.url);
};

const hasAccess = () => {
  return process.platform !== 'darwin' || systemPreferences.getMediaAccessStatus('screen') === 'granted';
};

/** Lets the page share screens and windows. Call this once the app is ready. */
export const serveScreens = () => {
  session.defaultSession.setDisplayMediaRequestHandler((request, respond) => {
    const chosen = takeChoice();

    const answer = async () => {
      const video = chosen && isFromApp(request) ? await findVideo(chosen) : undefined;

      respond(video ? { video, ...(request.audioRequested && canHearSystem && { audio: 'loopback' }) } : null);
    };

    void answer().catch(() => respond(null));
  });

  handle(SCREEN_CHANNELS.list, listSources);
  handle(SCREEN_CHANNELS.hasAccess, hasAccess);

  handle(SCREEN_CHANNELS.choose, (value) => {
    choice = { value: value as ScreenChoice, madeAt: Date.now() };
  });

  listen(SCREEN_CHANNELS.openSettings, () => {
    if (process.platform === 'darwin') {
      void shell.openExternal(MAC_SETTINGS);
    }
  });
};
