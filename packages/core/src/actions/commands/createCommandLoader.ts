import type { ActionContext } from '@core/actions/context';
import { toCommandIndex, type RawCommandIndex } from '@core/commands';
import { Routes, SECOND } from '@core/constants';
import { getCommandSourceKey } from '@core/stores';
import { wait } from '@core/lib';
import type { CommandSource } from '@core/types';

/** After a failed load, it isn't tried again for this long. */
const RETRY_DELAY = 5 * SECOND;

/** While Discord puts the commands together it answers without them. */
const MAX_ATTEMPTS = 3;
const NOT_READY_DELAY = 5 * SECOND;

const getPath = (source: CommandSource) => {
  switch (source.type) {
    case 'guild':
      return Routes.guilds.applicationCommands(source.id);

    case 'channel':
      return Routes.channels.applicationCommands(source.id);

    case 'application':
      return Routes.applications.commands(source.id);

    case 'user':
      return Routes.me.applicationCommands;
  }
};

/** Loads the commands of a server, DM, app or the user's own apps, when they aren't there or changed. */
export const createCommandLoader = (
  { rest, dispatcher, stores }: ActionContext,
  requestMembers: (guildId: string, userIds: string[]) => void,
) => {
  const request = async (source: CommandSource, attempt = 1): Promise<RawCommandIndex> => {
    const index = await rest.get<RawCommandIndex | null>(getPath(source));

    if (index?.application_commands) {
      return index;
    }

    if (attempt === MAX_ATTEMPTS) {
      throw new Error("Discord doesn't have the commands yet");
    }

    await wait(NOT_READY_DELAY);

    return request(source, attempt + 1);
  };

  /** Apps are shown with the name of their bot, which doesn't always come with the commands. */
  const requestBots = (guildId: string, { applications }: RawCommandIndex) => {
    const { users } = stores.users.getState();

    const missing = applications.flatMap(({ bot, bot_id: botId }) => {
      return bot || !botId || users[botId] ? [] : botId;
    });

    if (missing.length > 0) {
      requestMembers(guildId, missing);
    }
  };

  return async (source: CommandSource) => {
    const key = getCommandSourceKey(source);
    const { status, index: known, isOutdated, failedAt = 0 } = stores.commands.getState().commands[key] ?? {};
    const isFresh = known && !isOutdated;

    if (status === 'loading' || (status === 'failed' ? Date.now() - failedAt < RETRY_DELAY : isFresh)) {
      return;
    }

    dispatcher.dispatch('COMMANDS_LOAD_START', { key });

    try {
      const index = await request(source);

      dispatcher.dispatch('COMMANDS_LOADED', { key, index: toCommandIndex(index) });

      if (source.type === 'guild') {
        requestBots(source.id, index);
      }
    } catch {
      dispatcher.dispatch('COMMANDS_LOAD_FAILED', { key });
    }
  };
};
