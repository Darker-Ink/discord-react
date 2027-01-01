import type { ActionContext } from '@core/actions/context';
import { DAY, ReadStateType, Routes, SECOND } from '@core/constants';
import { getSnowflakeTime } from '@core/lib';
import type { ReadState } from '@core/types';

/** The start of the app is busy enough. */
const DELAY = 10 * SECOND;

/** The rest is for the next starts. */
const MAX_PER_START = 2;

/** An archived thread isn't in the store either, so its read state is kept for a while. */
const KEPT_FOR = 30 * DAY;

const VERSION = 2;

/** Discord keeps read states of channels that are gone, and their mentions would still be counted on phones. */
export const cleanUpReadStates = ({ rest, dispatcher, stores, permissions }: ActionContext) => {
  let timer: ReturnType<typeof setTimeout> | undefined;

  const isStale = ([channelId, { isSaved, lastReadId, mentionCount }]: [string, ReadState]) => {
    const channel = stores.channels.getState().channels[channelId];

    if (!isSaved) {
      return false;
    }

    if (channel) {
      return mentionCount > 0 && channel.guild_id !== undefined && !permissions.canView(channel);
    }

    return mentionCount > 0 || getSnowflakeTime(lastReadId ?? '0') < Date.now() - KEPT_FOR;
  };

  const cleanUp = async () => {
    const channelIds = [...stores.readStates.getState().readStates]
      .filter(isStale)
      .slice(0, MAX_PER_START)
      .map(([id]) => id);

    if (channelIds.length === 0) {
      return;
    }

    dispatcher.dispatch('READ_STATES_DELETE', { channelIds });

    for (const channelId of channelIds) {
      const body = { version: VERSION, read_state_type: ReadStateType.Channel };

      await rest
        .delete(Routes.readStates.channel(channelId), { body, waitsForRateLimits: true })
        .catch(() => undefined);
    }
  };

  dispatcher.subscribe('READY', ({ unavailableGuildIds }) => {
    clearTimeout(timer);

    // The channels of a server that's down look like they're gone.
    if (unavailableGuildIds.length === 0) {
      timer = setTimeout(() => void cleanUp(), DELAY);
    }
  });

  dispatcher.subscribe('GUILD_DELETE', ({ unavailable }) => {
    if (unavailable) {
      clearTimeout(timer);
    }
  });

  dispatcher.subscribe('LOGOUT', () => clearTimeout(timer));
};
