import { ChannelType } from 'discord-api-types/v10';
import { ME, MINUTE, Opcode, Routes, SECOND, StreamDeleteReason } from '@core/constants';
import type { APIError } from '@core/rest';
import type { CaptureError, StreamSettings } from '@core/types';
import { getUserSetting } from '@core/userSettings';
import { getCaptureError } from '@core/voice/media/captureError';
import type { ScreenSettings } from '@core/voice/engine/types';
import type { VoiceSession } from '@core/voice/session';
import { getBrowserStreamQuality, getStreamQuality, isAutoWatched, toVideoFormat } from '@core/voice/streamFormat';
import { getStreamKey, parseStreamKey, type StreamTarget } from '@core/voice/streamKey';
import type { ActionContext } from './context';

/** How long Discord has to answer. */
const TIMEOUTS = { usual: 5 * SECOND, stage: 12 * SECOND };

/** Someone who stopped may start again, so what the user watches isn't closed right away. */
const STOPPED_TIMEOUT = 3 * MINUTE;

/** From this many streams on, another one doesn't take the place of the others. */
const MANY_STREAMS = 2;

/** Discord tells the members of servers of this size that the user is live. In smaller ones it does that by itself. */
const NOTIFIED_MEMBERS = { min: 31, max: 50 };
const NOTIFY_DELAY = SECOND;

const STORAGE_KEY = 'streams';

const PREVIEW = { lifetime: 2 * MINUTE, maxTries: 5, retryDelay: 10 * SECOND };

interface WatchOptions {
  isFocused?: boolean;
  isAdded?: boolean;
}

/** Timers that are known by a name, so there's one of each at most. */
const createTimers = () => {
  const timers = new Map<string, ReturnType<typeof setTimeout>>();

  const stop = (name: string) => {
    clearTimeout(timers.get(name));
    timers.delete(name);
  };

  return {
    stop,

    start: (name: string, delay: number, run: () => void) => {
      stop(name);
      timers.set(name, setTimeout(run, delay));
    },

    stopAll: () => [...timers.keys()].forEach(stop),
  };
};

export interface ShareOptions {
  /** Shares in what `stores.streamSettings` says, where the user can choose it. Otherwise it's what browsers get. */
  usesSettings?: boolean;
}

/** What to share: a camera or capture card, or what the user picked in the desktop app. Otherwise they're asked. */
export type ShareTarget = Pick<ScreenSettings, 'device' | 'choice'>;

/** Shared screens. */
export const createStreamActions = (context: ActionContext, session: VoiceSession) => {
  const { rest, gateway, dispatcher, stores, storage } = context;
  const answers = createTimers();
  const stopped = createTimers();
  const notices = createTimers();

  /** The last one that started by itself. If the user closes it, it stays closed. */
  let autoWatchedKey: string | null = null;

  const getStreams = () => stores.streams.getState().streams;
  const getOwnId = () => stores.ownVoice.getState().userId;
  const getChannelType = (channelId: string) => stores.channels.getState().channels[channelId]?.type;

  const waitForAnswer = (streamKey: string) => {
    const isStage = getChannelType(parseStreamKey(streamKey).channelId) === ChannelType.GuildStageVoice;

    answers.start(streamKey, isStage ? TIMEOUTS.stage : TIMEOUTS.usual, () => {
      dispatcher.dispatch('STREAM_TIMEOUT', { streamKey });
    });
  };

  const close = (streamKey: string) => {
    answers.stop(streamKey);
    stopped.stop(streamKey);
    dispatcher.dispatch('STREAM_CLOSE', { streamKey });
  };

  const stop = (streamKey: string) => {
    if (getStreams()[streamKey]?.state !== 'ended') {
      gateway.send(Opcode.StreamDelete, { stream_key: streamKey });
    }

    close(streamKey);
  };

  const getOwnStreamKey = () => Object.keys(getStreams()).find((key) => getStreams()[key].ownerId === getOwnId());

  const getWatchedKeys = () => Object.keys(getStreams()).filter((key) => getStreams()[key].ownerId !== getOwnId());

  /** `isAdded` keeps the other streams that the user watches, and who's large. */
  const watch = (target: StreamTarget, { isFocused = true, isAdded = false }: WatchOptions = {}) => {
    const streamKey = getStreamKey(target);

    const others = getWatchedKeys().filter((key) => {
      return key !== streamKey && getStreams()[key].channelId === target.channelId;
    });

    const keepOthers = isAdded || others.length >= MANY_STREAMS;

    stopped.stop(streamKey);
    dispatcher.dispatch('STREAM_WATCH', { streamKey, keepOthers });

    if (!keepOthers) {
      getWatchedKeys()
        .filter((key) => key !== streamKey)
        .forEach(stop);
    }

    waitForAnswer(streamKey);
    gateway.send(Opcode.StreamWatch, { stream_key: streamKey });

    if (isFocused && !keepOthers) {
      dispatcher.dispatch('CALL_FOCUS_CHANGE', { channelId: target.channelId, id: streamKey });
    }
  };

  const isFull = (streamKey: string) => stores.streams.getState().fullKeys.has(streamKey);

  /** In calls with one person and in stages, a screen shows by itself. */
  const watchUnasked = (target: StreamTarget) => {
    const streamKey = getStreamKey(target);

    const isWanted =
      session !== null &&
      stores.ownVoice.getState().channelId === target.channelId &&
      isAutoWatched(getChannelType(target.channelId)) &&
      !(streamKey in getStreams()) &&
      streamKey !== autoWatchedKey &&
      !isFull(streamKey);

    if (isWanted) {
      autoWatchedKey = streamKey;
      watch(target, { isFocused: false });
    }

    return isWanted;
  };

  const notify = (streamKey: string) => {
    const { guildId, ownerId } = parseStreamKey(streamKey);
    const members = stores.memberCounts.getState().guilds[guildId ?? '']?.total ?? 0;
    const isAllowed = getUserSetting(stores.userSettings.getState().settings, 'streamNotificationsEnabled');

    if (ownerId === getOwnId() && isAllowed && members >= NOTIFIED_MEMBERS.min && members <= NOTIFIED_MEMBERS.max) {
      notices.start(streamKey, NOTIFY_DELAY, () => {
        // The stream works without it.
        void rest.post(Routes.streams.notify(streamKey)).catch(() => undefined);
      });
    }
  };

  /** A stream follows when the region of its channel is changed. */
  const followRegion = (channelId: string, region: string | null | undefined) => {
    const streamKey = getOwnStreamKey();
    const stream = streamKey === undefined ? undefined : getStreams()[streamKey];

    if (streamKey && stream?.channelId === channelId && region && stream.region && stream.region !== region) {
      void rest.patch(Routes.streams.root(streamKey), { body: { region } }).catch(() => undefined);
    }
  };

  dispatcher.subscribe('STREAM_CREATE', ({ stream_key: streamKey }) => {
    answers.stop(streamKey);
    notify(streamKey);
  });

  dispatcher.subscribe('STREAM_UPDATE', ({ stream_key: streamKey }) => answers.stop(streamKey));

  dispatcher.subscribe('STREAM_DELETE', ({ stream_key: streamKey, reason }) => {
    answers.stop(streamKey);

    if (reason === StreamDeleteReason.StreamFull) {
      close(streamKey);
    }
  });

  dispatcher.subscribe('CHANNEL_UPDATE', ({ id, rtc_region: region }) => followRegion(id, region));
  dispatcher.subscribe('CALL_UPDATE', ({ channel_id: id, region }) => followRegion(id, region));

  dispatcher.subscribe('VOICE_CHANNEL_SELECT', ({ guildId, channelId }) => {
    autoWatchedKey = null;

    const people = Object.values(stores.voiceStates.getState().voiceStates[guildId ?? ME] ?? {});

    const streamer = people.find((person) => {
      return person.channel_id === channelId && person.self_stream && person.user_id !== getOwnId();
    });

    if (streamer && channelId !== null) {
      watchUnasked({ guildId, channelId, ownerId: streamer.user_id });
    }
  });

  dispatcher.subscribe('VOICE_STATE_UPDATE_BATCH', ({ voice_states: changes }) => {
    for (const { user_id: ownerId, channel_id: channelId, guild_id: guildId = null, self_stream: isLive } of changes) {
      if (ownerId === getOwnId() || channelId === null) {
        continue;
      }

      const target = { guildId, channelId, ownerId };
      const streamKey = getStreamKey(target);
      const stream = getStreams()[streamKey];

      if ((isLive && watchUnasked(target)) || !stream) {
        continue;
      }

      if (!isLive && stream.state !== 'ended') {
        stopped.start(streamKey, STOPPED_TIMEOUT, () => close(streamKey));
      } else if (isLive) {
        stopped.stop(streamKey);

        if (stream.state === 'ended' && !isFull(streamKey)) {
          watch(target);
        }
      }
    }
  });

  // Streams belong to the channel that the user is in.
  stores.ownVoice.subscribe(({ channelId }, { channelId: old }) => {
    if (channelId !== old) {
      Object.keys(getStreams())
        .filter((key) => getStreams()[key].channelId !== channelId)
        .forEach(stop);
    }
  });

  /** The user's own stream goes by the settings, and follows them. */
  let usesSettings = false;

  const getOwnQuality = () => {
    const streamer = {
      user: stores.currentUser.getState().user,
      guild: stores.guilds.getState().guilds[stores.ownVoice.getState().guildId ?? ''],
    };

    return usesSettings
      ? getStreamQuality(stores.streamSettings.getState().settings, streamer)
      : getBrowserStreamQuality(streamer);
  };

  const getScreenSettings = () => ({
    format: toVideoFormat(getOwnQuality()),
    hasSound: !usesSettings || stores.streamSettings.getState().settings.hasSound,
  });

  const loadSettings = () => {
    try {
      const saved = JSON.parse(storage?.getItem(STORAGE_KEY) ?? 'null') as Partial<StreamSettings> | null;

      if (saved) {
        dispatcher.dispatch('STREAM_SETTINGS_CHANGE', saved);
      }
    } catch {
      // Something else wrote it. The usual settings are fine.
    }
  };

  loadSettings();

  dispatcher.subscribe('STREAM_SETTINGS_CHANGE', () => {
    const streamKey = getOwnStreamKey();
    const screen = streamKey === undefined ? null : session?.getScreen(streamKey);

    storage?.setItem(STORAGE_KEY, JSON.stringify(stores.streamSettings.getState().settings));

    if (usesSettings) {
      void screen?.update(getScreenSettings());
    }
  });

  const reset = () => {
    autoWatchedKey = null;
    answers.stopAll();
    stopped.stopAll();
    notices.stopAll();
  };

  dispatcher.subscribe('READY', reset);
  dispatcher.subscribe('LOGOUT', reset);

  return {
    watch,

    /** Stops to watch someone's screen, or to share the user's own. */
    stop,

    /**
     * Asks the user what to share, and shares it in the channel or call that they're in. Call it in a click. Returns why it
     * didn't work, `denied` when the user changed their mind, or null.
     */
    start: async ({
      usesSettings: uses = false,
      ...target
    }: ShareOptions & ShareTarget = {}): Promise<CaptureError | null> => {
      const { guildId, channelId, userId } = stores.ownVoice.getState();

      usesSettings = uses;

      if (!session || channelId === null || !userId) {
        return 'failed';
      }

      const streamKey = getStreamKey({ guildId, channelId, ownerId: userId });

      try {
        const screen = await session.engine.openScreen({ ...getScreenSettings(), ...target }, () => stop(streamKey));

        // They left while they chose.
        if (stores.ownVoice.getState().channelId !== channelId) {
          screen.stop();

          return 'failed';
        }

        session.setScreen(streamKey, screen);
      } catch (error) {
        return getCaptureError(error);
      }

      const channel = stores.channels.getState().channels[channelId];
      const call = stores.calls.getState().calls[channelId];

      dispatcher.dispatch('STREAM_START', { streamKey });
      waitForAnswer(streamKey);

      gateway.send(Opcode.StreamCreate, {
        type: guildId === null ? 'call' : 'guild',
        guild_id: guildId,
        channel_id: channelId,
        preferred_region: (guildId === null ? call?.region : channel?.rtc_region) ?? null,
      });

      return null;
    },

    /** Shares something else. Call it in a click. Returns what `start` does. */
    change: async (target: ShareTarget = {}): Promise<CaptureError | null> => {
      const streamKey = getOwnStreamKey();
      const screen = streamKey === undefined ? null : session?.getScreen(streamKey);

      if (!session || !screen || streamKey === undefined) {
        return 'failed';
      }

      try {
        await screen.change({ ...getScreenSettings(), ...target });
        session.refreshScreen(streamKey);

        return null;
      } catch (error) {
        return getCaptureError(error);
      }
    },

    /** What the user's own screen is shared in. */
    getOwnQuality,

    /** For this device. A stream that's going on changes too. */
    setSettings: (change: Partial<StreamSettings>) => dispatcher.dispatch('STREAM_SETTINGS_CHANGE', change),

    /** Whether what the user shares has any sound, also when it's off. */
    hasOwnSound: () => {
      const streamKey = getOwnStreamKey();

      return streamKey !== undefined && session?.getScreen(streamKey)?.canHaveSound() === true;
    },

    /** Stops the user's own, if there's one. */
    stopOwn: () => {
      const streamKey = getOwnStreamKey();

      if (streamKey) {
        stop(streamKey);
      }
    },

    /** Others see a picture instead, while the user does something that they shouldn't see. */
    setPaused: (isPaused: boolean) => {
      const streamKey = getOwnStreamKey();

      if (streamKey) {
        gateway.send(Opcode.StreamSetPaused, { stream_key: streamKey, paused: isPaused });
      }
    },

    /** Whether the user sees their own screen in the call. */
    setOwnHidden: (channelId: string, isHidden: boolean) => {
      dispatcher.dispatch('CALL_OWN_STREAM_HIDE', { channelId, isHidden });
    },

    /** Loads a picture of someone's screen. Call it where one is shown. It does nothing while the last one is new. */
    loadPreview: async (target: StreamTarget) => {
      const streamKey = getStreamKey(target);
      const known = stores.streamPreviews.getState().previews[streamKey];
      const now = Date.now();

      if (known?.isLoading || (known && (known.tries >= PREVIEW.maxTries || now < known.expiresAt))) {
        return;
      }

      const tries = (known?.tries ?? 0) + 1;

      dispatcher.dispatch('STREAM_PREVIEW_REQUEST', { streamKey });

      try {
        const { url } = await rest.get<{ url: string }>(Routes.streams.preview(streamKey), { query: { version: now } });

        dispatcher.dispatch('STREAM_PREVIEW_LOADED', { streamKey, url, expiresAt: Date.now() + PREVIEW.lifetime });
      } catch (error) {
        const { retry_after: retryAfter } = ((error as APIError).body ?? {}) as { retry_after?: number };
        const delay = retryAfter === undefined ? PREVIEW.retryDelay * tries : retryAfter * SECOND;

        dispatcher.dispatch('STREAM_PREVIEW_LOADED', { streamKey, expiresAt: Date.now() + delay });
      }
    },
  };
};
