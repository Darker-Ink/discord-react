import { ErrorCode, LONGEST_TIMEOUT, MINUTE, Routes, SaveDelay, SECOND, SettingsType } from '@core/constants';
import { getRetryDelay } from '@core/lib';
import { APIError } from '@core/rest';
import { encodeSettings, type SettingsKind } from '@core/userSettings';
import { getChangedSections } from '@core/userSettings/sections';
import type { ActionContext } from '@core/actions/context';

const RETRY_DELAYS = { first: 5 * SECOND, longest: 5 * MINUTE };

/** Many clients reconnect at the same moment. */
const RECONNECT_DELAY = 5 * SECOND;

/** After this many answers that something else changed, it's saved over whatever is there. */
const MAX_CONFLICTS = 3;

/** Browsers allow 64 KB for all requests that go on after the page closed. Both kinds can be saved at once. */
const MAX_KEEPALIVE_LENGTH = 30_000;

const PATHS: Record<SettingsKind, string> = {
  settings: Routes.me.settingsProto(SettingsType.Preloaded),
  frecency: Routes.me.settingsProto(SettingsType.Frecency),
};

interface SettingsAnswer {
  settings: string;

  /** Nothing was saved, because the settings changed somewhere else. */
  out_of_date?: boolean;
}

const isTemporary = (error: unknown) => {
  return !(error instanceof APIError) || error.status >= 500 || error.status === 401 || error.status === 429;
};

/** Saves the edits in the store, together and as late as they allow. */
export const createSettingsSaver = (kind: SettingsKind, { rest, dispatcher, stores }: ActionContext) => {
  const { userSettings, session } = stores;

  let timer: ReturnType<typeof setTimeout> | undefined;
  let dueAt = Infinity;

  /** The one that's running. Answers of others are from before a logout. */
  let request: symbol | null = null;

  let retries = 0;
  let conflicts = 0;
  let isLoaded = false;

  /** Something asked for it, so it's loaded again for each new session. */
  let isWanted = false;

  /** It was time to save while another request was running. */
  let isLate = false;

  const getEdits = () => userSettings.getState().edits.filter((edit) => edit.kind === kind);

  const stopTimer = () => {
    clearTimeout(timer);
    dueAt = Infinity;
  };

  /** Doesn't push back a save that comes sooner. */
  const schedule = (delay: number) => {
    const time = Date.now() + delay;

    if (time < dueAt) {
      stopTimer();
      dueAt = time;
      timer = setTimeout(run, Math.min(delay, LONGEST_TIMEOUT));
    }
  };

  const finish = (proto: string, savedEdits: number[] = []) => {
    isLoaded = true;
    dispatcher.dispatch('USER_SETTINGS_LOADED', { kind, proto, savedEdits });
  };

  const drop = (edits: number[], error?: unknown) => {
    dispatcher.dispatch('USER_SETTINGS_EDITS_DROPPED', { kind, edits, error });
  };

  const getDelayAfterReconnect = () => RECONNECT_DELAY * (1 + Math.random());

  /** Resolves with whether there's more to save. */
  const save = async (isCurrent: () => boolean) => {
    const { saved, [kind]: current } = userSettings.getState();
    const known = saved[kind];
    const edits = getEdits().map(({ id }) => id);
    const changes = known && current && getChangedSections(kind, known, current);

    if (!known || !changes) {
      drop(edits);

      return false;
    }

    const settings = encodeSettings(kind, changes);

    try {
      const answer = await rest.patch<SettingsAnswer>(PATHS[kind], {
        // The page may be closing.
        keepalive: settings.length < MAX_KEEPALIVE_LENGTH,

        body: {
          settings,
          // A section has more settings than the one that changed, so it must not replace a newer one.
          required_data_version: conflicts < MAX_CONFLICTS ? (known.versions?.dataVersion ?? 0) : undefined,
        },
      });

      if (isCurrent()) {
        conflicts = answer.out_of_date ? conflicts + 1 : 0;
        finish(answer.settings, answer.out_of_date ? [] : edits);
      }

      return answer.out_of_date === true;
    } catch (error) {
      if (isCurrent() && !isTemporary(error)) {
        drop(edits, error);

        // What the client knows may be wrong.
        isLoaded &&= !(error instanceof APIError && error.code === ErrorCode.InvalidUserSettings);
      }

      throw error;
    }
  };

  const load = async (isCurrent: () => boolean) => {
    const { settings } = await rest.get<SettingsAnswer>(PATHS[kind]);

    if (isCurrent()) {
      finish(settings);
    }

    return getEdits().length > 0;
  };

  /** Resolves with how long to wait before the next request, or null when there's nothing left. */
  const send = async (isCurrent: () => boolean) => {
    const wasLoaded = isLoaded;

    try {
      const hasMore = await (wasLoaded ? save(isCurrent) : load(isCurrent));

      retries = 0;

      return hasMore ? 0 : null;
    } catch (error) {
      if (!isTemporary(error)) {
        return wasLoaded && !isLoaded ? 0 : null;
      }

      const limit = error instanceof APIError ? Number(error.body.retry_after ?? 0) * SECOND : 0;
      const delay = Math.max(getRetryDelay(retries, RETRY_DELAYS), limit);

      retries += 1;

      return delay;
    }
  };

  /** One request at a time: first the settings themselves, then what changed in them. */
  const run = async () => {
    stopTimer();

    if (request) {
      isLate = true;

      return;
    }

    // Connecting runs it again.
    if (session.getState().connection !== 'connected') {
      return;
    }

    const id = Symbol(kind);

    request = id;

    const isCurrent = () => request === id;
    const delay = await send(isCurrent);

    if (!isCurrent()) {
      return;
    }

    if (delay !== null || isLate) {
      schedule(delay ?? 0);
    }

    request = null;
    isLate = false;
  };

  dispatcher.subscribe('READY', () => {
    const isReload = isLoaded;

    // Changes from while the client was away aren't in `READY` for the one that loads later.
    isLoaded = kind === 'settings';

    if (getEdits().length > 0 || (isWanted && !isLoaded)) {
      schedule(isReload ? getDelayAfterReconnect() : 0);
    }
  });

  dispatcher.subscribe('RESUMED', () => {
    if (getEdits().length > 0 || (isWanted && !isLoaded)) {
      schedule(getDelayAfterReconnect());
    }
  });

  dispatcher.subscribe('LOGOUT', () => {
    stopTimer();
    request = null;
    retries = 0;
    conflicts = 0;
    isLoaded = false;
    isWanted = false;
    isLate = false;
  });

  return {
    /** Saves the edits in the store after a delay. One of `SaveDelay`. */
    schedule: (delay: number) => {
      isWanted = true;

      // Not all clients should save at the same moment.
      schedule(delay >= SaveDelay.Automatic ? delay + Math.random() * SaveDelay.Automatic : delay);
    },

    /** Saves now what waits for its delay. */
    flush: () => (isLoaded && getEdits().length > 0 ? run() : Promise.resolve()),

    /** Does nothing when it's loaded. */
    load: () => {
      isWanted = true;

      if (!isLoaded) {
        schedule(0);
      }
    },
  };
};
