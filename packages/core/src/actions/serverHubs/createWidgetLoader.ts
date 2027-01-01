import type { ActionContext } from '@core/actions/context';
import { Routes, SECOND } from '@core/constants';
import { ClientError, getRetryDelay, wait, type Loadable } from '@core/lib';
import type { WidgetData } from '@core/types';

/** Discord leaves out widgets that it has to count first, so they're asked for again a few times. */
const TRIES = 3;

const RETRY_DELAYS = { first: SECOND, longest: 10 * SECOND };

interface Answer {
  widgets: { id: string; data?: WidgetData | null }[];
}

/** Loads what the widgets of a hub show. */
export const createWidgetLoader = ({ rest, dispatcher, stores }: ActionContext) => {
  const running = new Map<string, { promise: Promise<void>; controller: AbortController }>();

  const getData = (guildId: string) => stores.serverHubs.getState().data[guildId] ?? {};

  const setData = (guildId: string, ids: string[], update: (id: string) => Loadable<WidgetData>) => {
    if (ids.length > 0) {
      dispatcher.dispatch('SERVER_HUB_DATA_CHANGE', {
        guildId,
        data: Object.fromEntries(ids.map((id) => [id, update(id)])),
      });
    }
  };

  const fail = (guildId: string, ids: string[], error: unknown) => {
    setData(guildId, ids, (id) => ({ ...getData(guildId)[id], isLoading: false, error }));
  };

  /** Resolves with the ones that Discord didn't answer. */
  const request = async (guildId: string, ids: string[], signal: AbortSignal) => {
    const { widgets } = await rest.get<Answer>(Routes.serverHubs.widgets(guildId), {
      query: { widget_ids: ids },
      signal,
    });

    const answers = new Map(widgets.flatMap(({ id, data }) => (data ? [[id, data]] : [])));

    if (!signal.aborted) {
      setData(
        guildId,
        ids.filter((id) => answers.has(id)),
        (id) => ({ value: answers.get(id), isLoading: false, loadedAt: Date.now() }),
      );
    }

    return ids.filter((id) => !answers.has(id));
  };

  const run = async (guildId: string, ids: string[], signal: AbortSignal) => {
    let missing = ids;

    setData(guildId, ids, (id) => ({ ...getData(guildId)[id], isLoading: true, error: undefined }));

    try {
      for (let failures = 0; missing.length > 0 && failures < TRIES; failures += 1) {
        if (failures > 0) {
          await wait(getRetryDelay(failures - 1, RETRY_DELAYS), signal);
        }

        signal.throwIfAborted();
        missing = await request(guildId, missing, signal);
      }

      if (!signal.aborted) {
        fail(guildId, missing, new ClientError("Discord didn't send this widget."));
      }
    } catch (error) {
      if (!signal.aborted) {
        fail(guildId, missing, error);
      }
    }
  };

  const stop = (guildId: string) => {
    running.get(guildId)?.controller.abort();
    running.delete(guildId);
  };

  // What's on its way is about the widgets as they were.
  dispatcher.subscribe('SERVER_HUB_SAVED', ({ guildId }) => stop(guildId));
  dispatcher.subscribe('GUILD_DELETE', ({ id }) => stop(id));
  dispatcher.subscribe('LOGOUT', () => [...running.keys()].forEach(stop));

  const getWantedIds = (guildId: string, force: boolean) => {
    const widgets = stores.serverHubs.getState().hubs[guildId]?.value?.widgets ?? [];
    const data = getData(guildId);

    return widgets
      .filter(({ id, requires_hydration: needsData }) => needsData && (force || !data[id]))
      .map(({ id }) => id);
  };

  /** Only loads what isn't there yet and didn't fail. `force` loads everything again. */
  return (guildId: string, { force = false } = {}): Promise<void> => {
    const current = running.get(guildId);

    if (current) {
      return current.promise;
    }

    const ids = getWantedIds(guildId, force);

    if (ids.length === 0) {
      return Promise.resolve();
    }

    const controller = new AbortController();

    const promise = run(guildId, ids, controller.signal).finally(() => {
      if (running.get(guildId)?.controller === controller) {
        running.delete(guildId);
      }
    });

    running.set(guildId, { promise, controller });

    return promise;
  };
};
