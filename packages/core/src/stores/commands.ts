import { ChannelType } from '@core/constants';
import type { AppDispatcher } from '@core/events';
import { omit, updateKey } from '@core/lib';
import type { CommandIndex, CommandSource } from '@core/types';
import type { createChannelsStore } from './channels';
import { createEventStore } from './createEventStore';

export interface LoadedCommands {
  index?: CommandIndex;
  status: 'loading' | 'loaded' | 'failed';

  /** The commands changed, so they have to be loaded again. */
  isOutdated: boolean;

  /** When the last load failed, in milliseconds. */
  failedAt?: number;
}

export interface CommandsState {
  /** By `getCommandSourceKey`. */
  commands: Record<string, LoadedCommands>;
}

const USER_KEY = 'user';

export const getCommandSourceKey = (source: CommandSource) => (source.type === 'user' ? USER_KEY : source.id);

const makeOutdated = ({ commands }: CommandsState, keys: string[]) => ({
  commands: keys.reduce((next, key) => {
    return updateKey(next, key, (known) => (known.isOutdated ? known : { ...known, isOutdated: true }));
  }, commands),
});

const hasApplication = ({ index }: LoadedCommands, applicationId: string) => {
  return index?.applications.some(({ id }) => id === applicationId) ?? false;
};

export const createCommandsStore = (
  dispatcher: AppDispatcher,
  { channels }: { channels: ReturnType<typeof createChannelsStore> },
) => {
  /** The DMs with the apps of a server have the same commands. */
  const getBotChannelIds = (index: CommandIndex | undefined) => {
    const botIds = new Set(index?.applications.map(({ bot, bot_id: botId }) => botId ?? bot?.id));

    return Object.values(channels.getState().channels)
      .filter(({ type, recipient_ids: recipientIds }) => type === ChannelType.DM && botIds.has(recipientIds?.[0]))
      .map(({ id }) => id);
  };

  return createEventStore<CommandsState>({
    initialState: { commands: {} },
    handlers: {
      READY: (state) => makeOutdated(state, Object.keys(state.commands)),

      COMMANDS_LOAD_START: ({ commands }, { key }) => ({
        commands: { ...commands, [key]: { ...commands[key], status: 'loading', isOutdated: false } },
      }),

      // It can be outdated again by now.
      COMMANDS_LOADED: ({ commands }, { key, index }) => ({
        commands: updateKey(commands, key, ({ isOutdated }) => ({ index, isOutdated, status: 'loaded' })),
      }),

      COMMANDS_LOAD_FAILED: ({ commands }, { key }) => ({
        commands: updateKey(commands, key, (known) => ({ ...known, status: 'failed', failedAt: Date.now() })),
      }),

      COMMANDS_OUTDATED: (state, { applicationId }) => {
        const keys = Object.keys(state.commands);

        return makeOutdated(
          state,
          keys.filter((key) => hasApplication(state.commands[key], applicationId)),
        );
      },

      GUILD_APPLICATION_COMMAND_INDEX_UPDATE: (state, { guild_id: guildId }) => {
        return makeOutdated(state, [guildId, ...getBotChannelIds(state.commands[guildId]?.index)]);
      },

      USER_APPLICATION_UPDATE: (state) => makeOutdated(state, [USER_KEY]),
      USER_APPLICATION_REMOVE: (state) => makeOutdated(state, [USER_KEY]),

      CHANNEL_DELETE: ({ commands }, { id }) => ({ commands: omit(commands, id) }),
      GUILD_DELETE: ({ commands }, { id }) => ({ commands: omit(commands, id) }),

      LOGOUT: () => ({ commands: {} }),
    },
  })(dispatcher);
};
