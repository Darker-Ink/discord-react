import type { StoreApi } from 'zustand/vanilla';
import { ActivityType } from '@core/constants';
import { isEqual } from '@core/lib';
import { getShownActivities } from '@core/presences';
import { createSpotifyActivity } from '@core/spotify/createSpotifyActivity';
import type { Activity, Status } from '@core/types';
import { getCustomStatus, getUserSetting } from '@core/userSettings';
import type { AccountState } from './account';
import { createDerivedStore } from './createDerivedStore';
import type { CurrentUserState } from './currentUser';
import type { GuildsState } from './guilds';
import type { RunningGameState } from './runningGame';
import type { IdleState } from './idle';
import { getRemoteActivities, type SessionsState } from './sessions';
import { getSpotifyPlaying, type SpotifyState } from './spotify';
import type { UserSettingsState } from './userSettings';

/** What others see of the user. The gateway only sends the presences of other people. */
export interface OwnPresenceState {
  /** `unknown` before the client is ready. */
  status: Status;

  /** With what the user does on other devices. */
  activities: Activity[];

  /** What this device adds to it. */
  localActivities: Activity[];

  idleSince: number | null;
  isAfk: boolean;
}

interface UsedStores {
  currentUser: StoreApi<CurrentUserState>;
  account: StoreApi<AccountState>;
  spotify: StoreApi<SpotifyState>;
  runningGame: StoreApi<RunningGameState>;
  userSettings: StoreApi<UserSettingsState>;
  idle: StoreApi<IdleState>;
  sessions: StoreApi<SessionsState>;
  guilds: StoreApi<GuildsState>;
}

const getStatus = (saved: string | undefined, isIdle: boolean) => {
  const status = !saved || saved === 'unknown' ? 'online' : (saved as Status);

  return status === 'online' && isIdle ? 'idle' : status;
};

/** Only while the user is there, and when they want it on their connected account. */
const getMusic = ({ currentUser, account, spotify, idle }: UsedStores) => {
  const playing = getSpotifyPlaying(spotify.getState());

  const connection = account
    .getState()
    .connections.find(({ id, type }) => type === 'spotify' && id === playing?.accountId);

  return playing && connection?.show_activity && idle.getState().idleSince === null
    ? createSpotifyActivity(playing, currentUser.getState().user?.id ?? '', spotify.getState().host?.partyId)
    : null;
};

const getGame = ({ runningGame, userSettings }: UsedStores): Activity | null => {
  const { game } = runningGame.getState();

  if (!game || !getUserSetting(userSettings.getState().settings, 'showCurrentGame')) {
    return null;
  }

  return {
    type: ActivityType.Playing,
    name: game.name,
    application_id: game.applicationId ?? undefined,
    timestamps: { start: game.startedAt },
  };
};

const isHidden = (status: Status) => status === 'invisible' || status === 'unknown';

/** Two devices can show the same game. */
const removeDuplicates = (activities: Activity[]) => {
  return [
    ...new Map(
      activities
        .toReversed()
        .map((activity) => [[activity.type, activity.application_id, activity.name].join(), activity]),
    ).values(),
  ];
};

const calculate = (stores: UsedStores): OwnPresenceState => {
  const { settings } = stores.userSettings.getState();
  const { idleSince, isAfk } = stores.idle.getState();
  const sessions = stores.sessions.getState();
  const isReady = sessions.ownId !== null;
  const status = isReady ? getStatus(settings?.status?.status?.value, idleSince !== null) : 'unknown';

  const findEmoji = (id: string) => {
    return Object.values(stores.guilds.getState().guilds)
      .flatMap(({ emojis }) => emojis)
      .find((emoji) => emoji.id === id);
  };

  const customStatus = isHidden(status) ? null : getCustomStatus(settings, findEmoji);
  const music = isHidden(status) ? null : getMusic(stores);
  const game = isHidden(status) ? null : getGame(stores);
  const localActivities = [customStatus, game, music].filter((activity) => activity !== null);
  const remoteActivities = getRemoteActivities(sessions).filter(({ type }) => type !== ActivityType.Custom);

  return {
    status,
    idleSince,
    isAfk,
    localActivities,
    activities: getShownActivities(removeDuplicates([...localActivities, ...remoteActivities])),
  };
};

const NOT_READY: OwnPresenceState = {
  status: 'unknown',
  activities: [],
  localActivities: [],
  idleSince: null,
  isAfk: false,
};

export const createOwnPresenceStore = (stores: UsedStores) => {
  return createDerivedStore(
    [stores.userSettings, stores.idle, stores.sessions, stores.account, stores.spotify, stores.runningGame],
    NOT_READY,
    (previous) => {
      const next = calculate(stores);

      return isEqual(next, previous) ? previous : next;
    },
  );
};
