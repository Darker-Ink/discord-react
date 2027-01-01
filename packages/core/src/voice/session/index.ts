import type { ActionContext } from '@core/actions/context';
import { SECOND } from '@core/constants';
import { createBrowserEngine } from '@core/voice/engine/createBrowserEngine';
import { createNativeEngine } from '@core/voice/native/createNativeEngine';
import { createStreamController } from './createStreamController';
import { createVideoView } from './createVideoView';
import { createVoiceController } from './createVoiceController';
import { restoreVoice } from './restoreVoice';

/** How long a voice server has to answer after the computer went online or offline. */
const CHECK_TIMEOUTS = { online: 5 * SECOND, offline: 15 * SECOND };

/** Makes the connections for calls and shared screens by itself, from what happens in the stores. Null where there can't be calls. */
export const createVoiceSession = (context: ActionContext) => {
  const { stores, voiceBrowser: browser, nativeVoice } = context;

  if (!browser) {
    return null;
  }

  const engine = nativeVoice
    ? createNativeEngine(context, browser, nativeVoice)
    : createBrowserEngine(context, browser);

  const update = () => {
    voice.update();
    streams.update();
  };

  const view = createVideoView(context, browser, () => update());
  const voice = createVoiceController(context, engine, view);
  const streams = createStreamController(context, browser, engine, view);

  restoreVoice(context, browser);

  const check = (timeout: number) => {
    voice.check(timeout);
    streams.check(timeout);
  };

  globalThis.addEventListener?.('online', () => check(CHECK_TIMEOUTS.online));
  globalThis.addEventListener?.('offline', () => check(CHECK_TIMEOUTS.offline));

  const getAudio = () => stores.userSettings.getState().settings?.audioContextSettings;
  const getChannel = () => stores.channels.getState().channels[stores.ownVoice.getState().channelId ?? ''];

  stores.voiceSettings.subscribe(update);
  stores.callParticipants.subscribe(update);
  stores.callViews.subscribe(update);

  stores.ownVoice.subscribe((state, old) => {
    if (state.selfDeaf !== old.selfDeaf || state.isServerDeafened !== old.isServerDeafened) {
      update();
    }
  });

  stores.callVideos.subscribe(({ disabledUserIds }, { disabledUserIds: old }) => {
    if (disabledUserIds !== old) {
      update();
    }
  });

  // These two change all the time for other reasons.
  let audio = getAudio();
  let channel = getChannel();

  stores.userSettings.subscribe(() => {
    if (getAudio() !== audio) {
      audio = getAudio();
      update();
    }
  });

  stores.channels.subscribe(() => {
    if (getChannel() !== channel) {
      channel = getChannel();
      engine.updateMute();
      update();
    }
  });

  return {
    engine,
    setScreen: streams.setScreen,
    getScreen: streams.getScreen,
    refreshScreen: streams.refreshScreen,
    setShown: view.setShown,

    allowSound: async () => {
      await engine.allowSound();
      voice.play();
      streams.play();
      context.dispatcher.dispatch('VOICE_SOUND_BLOCKED', { isBlocked: false });
    },
  };
};

export type VoiceSession = ReturnType<typeof createVoiceSession>;
