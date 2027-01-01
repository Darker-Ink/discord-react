import { createStore, type StoreApi } from 'zustand/vanilla';
import { ActivityType } from '@core/constants';
import { isEqual } from '@core/lib';
import { getShownActivities } from '@core/presences';
import type { Activity, Status } from '@core/types';
import { getCustomStatus } from '@core/userSettings';
import type { GuildsState } from './guilds';
import type { IdleState } from './idle';
import { getRemoteActivities, type SessionsState } from './sessions';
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
  userSettings: StoreApi<UserSettingsState>;
  idle: StoreApi<IdleState>;
  sessions: StoreApi<SessionsState>;
  guilds: StoreApi<GuildsState>;
}

const getStatus = (saved: string | undefined, isIdle: boolean) => {
  const status = !saved || saved === 'unknown' ? 'online' : (saved as Status);

  return status === 'online' && isIdle ? 'idle' : status;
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
  const localActivities = customStatus ? [customStatus] : [];
  const remoteActivities = getRemoteActivities(sessions).filter(({ type }) => type !== ActivityType.Custom);

  return {
    status,
    idleSince,
    isAfk,
    localActivities,
    activities: getShownActivities(removeDuplicates([...localActivities, ...remoteActivities])),
  };
};

/** Follows the other stores. It changes together with them, so there's nothing in between to send. */
export const createOwnPresenceStore = (stores: UsedStores): StoreApi<OwnPresenceState> => {
  const store = createStore(() => calculate(stores));

  const update = () => {
    const next = calculate(stores);

    if (!isEqual(next, store.getState())) {
      store.setState(next);
    }
  };

  stores.userSettings.subscribe(({ settings }, { settings: previous }) => {
    if (settings?.status !== previous?.status) {
      update();
    }
  });

  stores.idle.subscribe(update);
  stores.sessions.subscribe(update);

  return store;
};
