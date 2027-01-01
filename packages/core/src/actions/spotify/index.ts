import type { ActionContext } from '@core/actions/context';
import { MINUTE, Routes, SECOND } from '@core/constants';
import { isEqual } from '@core/lib';
import { createSpotifyApi } from '@core/spotify/createSpotifyApi';
import { createTimer } from '@core/spotify/createTimer';
import { findSpotifyActivity, isSpotifyParty } from '@core/spotify/party';
import { readTrack, type SpotifyPlayer } from '@core/spotify/readPlayer';
import { getActiveSpotifyDevice, getSpotifyPlaying } from '@core/stores/spotify';
import type { Activity, SpotifyContext, SpotifyDevice } from '@core/types';
import { findDevice } from './findDevice';
import { watchAccounts } from './watchAccounts';
import { watchVoice } from './watchVoice';

/** The progress is never exact, and a new start time would be a new status. */
const TIME_TOLERANCE = 1.5 * SECOND;

/** Spotify says when the next track starts. Without that, it's over this long after the end. */
const TRACK_END_DELAY = 5 * SECOND;

const STOP_DELAY = 5 * SECOND;

/** How long someone can play nothing before the user stops listening along. */
const SILENT_HOST_DELAY = 5 * MINUTE;

interface SpotifyMetadata {
  context_uri?: string;
  type?: string;
}

/** Why someone can't listen along. */
export class SpotifyPremiumError extends Error {
  constructor() {
    super('Only Spotify Premium can listen along');
  }
}

/** What the user plays on Spotify, and playing what others do. */
export const createSpotifyActions = (context: ActionContext) => {
  const { stores, dispatcher, rest } = context;
  const api = createSpotifyApi({ rest, onRevoked: (accountId) => accounts.disconnect(accountId) });

  const endTimer = createTimer();
  const stopTimer = createTimer();
  const silenceTimer = createTimer();

  const getState = () => stores.spotify.getState();
  const getAccount = (accountId: string) => getState().accounts[accountId];

  const findActivity = (userId: string) => {
    const isSelf = userId === stores.currentUser.getState().user?.id;
    const source = isSelf ? stores.ownPresence.getState() : stores.presences.getState().presences[userId];

    return findSpotifyActivity(source?.activities);
  };

  const stopPlaying = (accountId: string) => {
    if (getAccount(accountId)) {
      dispatcher.dispatch('SPOTIFY_ACCOUNT_CHANGE', { accountId, changes: { playing: null } });
    }
  };

  const pause = async () => {
    const active = getActiveSpotifyDevice(getState());

    if (active) {
      await api.pause(active.accountId);
    }
  };

  const stopListeningAlong = () => {
    const { host } = getState();

    if (!host) {
      return;
    }

    const isSameTrack = getSpotifyPlaying(getState())?.track.id === host.trackId;

    stopTimer.stop();
    silenceTimer.stop();
    dispatcher.dispatch('SPOTIFY_HOST_CHANGE', { host: null });

    if (isSameTrack) {
      void pause().catch(() => undefined);
    }
  };

  /** Spotify only says what an album or playlist is when it's asked. Private playlists stay private. */
  const loadContext = async (accountId: string, source: SpotifyContext | null | undefined) => {
    if (source?.type !== 'album' && source?.type !== 'playlist') {
      return null;
    }

    const known = getAccount(accountId)?.playing?.context;

    const loaded =
      known?.uri === source.uri || source.type === 'album' || !source.href
        ? (known ?? source)
        : await api.get<SpotifyContext>(accountId, source.href).catch(() => null);

    return loaded?.type === 'playlist' && !loaded.public ? null : loaded;
  };

  const markActive = (devices: SpotifyDevice[], device: SpotifyDevice): SpotifyDevice[] => {
    const others = devices.filter(({ id }) => id !== device.id).map((other) => ({ ...other, is_active: false }));

    return [...others, { ...device, is_active: true }];
  };

  const handlePlayer = async (accountId: string, player: SpotifyPlayer | null) => {
    if (!player) {
      endTimer.stop();
      stopPlaying(accountId);

      return;
    }

    const source = await loadContext(accountId, player.context);
    const account = getAccount(accountId);

    if (!account) {
      return;
    }

    const { device, is_playing: isPlaying, progress_ms: progress, repeat_state: repeat } = player;
    const position = progress ?? 0;
    const track = isPlaying ? readTrack(player) : undefined;
    const { host } = getState();
    const startTime = Date.now() - position;
    const lastStart = account.playing?.startTime ?? 0;

    const playing = track
      ? {
          track,
          startTime: Math.abs(startTime - lastStart) > TIME_TOLERANCE ? startTime : lastStart,
          context: source,
          isRepeating: repeat !== 'off',
        }
      : null;

    // Between two tracks of someone else it stops for a moment.
    const isChangingTrack = Boolean(device && host) && position === 0 && !isPlaying;
    const next = isChangingTrack ? account.playing : playing;
    const devices = device ? markActive(account.devices, device) : account.devices;

    if (!isEqual(account.playing, next) || !isEqual(account.devices, devices)) {
      dispatcher.dispatch('SPOTIFY_ACCOUNT_CHANGE', { accountId, changes: { playing: next, devices } });
    }

    if (track && !isChangingTrack) {
      endTimer.start(track.duration - position + TRACK_END_DELAY, () => stopPlaying(accountId));
    } else {
      endTimer.stop();
    }

    const hasLeft = (!isPlaying && position > 0) || !device || (playing && playing.track.id !== host?.trackId);

    if (host && hasLeft) {
      stopTimer.start(STOP_DELAY, () => {
        stopListeningAlong();
        stopPlaying(accountId);
      });
    } else {
      stopTimer.stop();
    }
  };

  const accounts = watchAccounts(context, {
    api,
    onPlayer: (accountId, player) => void handlePlayer(accountId, player),
  });

  /** Plays what someone else does, from where they are. */
  const follow = async (userId: string, { sync_id: trackId, party, timestamps, metadata }: Activity) => {
    const active = getActiveSpotifyDevice(getState());

    if (!active || !trackId || !party?.id || !isSpotifyParty(party.id)) {
      return;
    }

    const { accountId, device } = active;
    const startTime = Number(timestamps?.start ?? Date.now());

    dispatcher.dispatch('SPOTIFY_HOST_CHANGE', { host: { userId, partyId: party.id, trackId, startTime } });

    await api.play(accountId, {
      trackId,
      type: (metadata as SpotifyMetadata | undefined)?.type ?? 'track',
      deviceId: device.id,
      position: Math.max(0, Date.now() - startTime),

      // Repeating would start the track again, just before the next one.
      isRepeating: getAccount(accountId)?.playing?.isRepeating === false ? undefined : false,
    });

    dispatcher.dispatch('SPOTIFY_PLAY', { trackId });
  };

  const watchHost = () => {
    const { host } = getState();

    if (!host || !getActiveSpotifyDevice(getState())) {
      return;
    }

    const activity = findActivity(host.userId);

    if (!activity) {
      silenceTimer.startOnce(SILENT_HOST_DELAY, stopListeningAlong);

      return;
    }

    silenceTimer.stop();

    const { sync_id: trackId, timestamps, party } = activity;
    const isOtherTrack = trackId !== undefined && trackId !== host.trackId;
    const hasMoved = timestamps !== undefined && timestamps !== null && Number(timestamps.start) !== host.startTime;

    if (isOtherTrack || hasMoved) {
      void follow(host.userId, activity).catch(() => undefined);
    } else if (party?.id && party.id !== host.partyId) {
      dispatcher.dispatch('SPOTIFY_HOST_CHANGE', { host: { ...host, partyId: party.id } });
    }
  };

  stores.presences.subscribe(watchHost);
  stores.ownPresence.subscribe(watchHost);
  watchVoice(context, pause);

  dispatcher.subscribe('LOGOUT', () => [endTimer, stopTimer, silenceTimer].forEach((timer) => timer.stop()));

  const loadMetadata = async (userId: string, activity: Activity): Promise<SpotifyMetadata> => {
    const known = activity.metadata as SpotifyMetadata | undefined;

    if (known && Object.keys(known).length > 0) {
      return known;
    }

    return rest.get<SpotifyMetadata>(
      Routes.users.activityMetadata(userId, activity.session_id ?? '', activity.application_id ?? 'undefined'),
    );
  };

  return {
    /** Plays the same track, once. */
    play: async (userId: string, activity: Activity) => {
      const { accountId, device } = await findDevice(context);
      const { context_uri: contextUri, type = 'track' } = await loadMetadata(userId, activity);

      stopListeningAlong();

      if (activity.sync_id) {
        await api.play(accountId, { trackId: activity.sync_id, type, deviceId: device.id, contextUri });
        dispatcher.dispatch('SPOTIFY_PLAY', { trackId: activity.sync_id });
      }
    },

    /** Plays everything that someone does until one of them stops. Rejects with a `SpotifyPremiumError` without Premium. */
    listenAlong: async (userId: string, activity: Activity) => {
      const { accountId } = await findDevice(context);
      const isPremium = getAccount(accountId)?.isPremium || (await accounts.loadPremium(accountId));

      if (!isPremium) {
        throw new SpotifyPremiumError();
      }

      await follow(userId, activity);
    },

    stopListeningAlong,

    /** The links on someone's status. */
    loadMetadata,

    /** The user read that the music was paused because they talked. */
    dismissVoicePause: () => dispatcher.dispatch('SPOTIFY_VOICE_PAUSE_CHANGE', { isPaused: false }),
  };
};
