import { APIError, type GuildCommand } from '@discord/core';
import { createStore } from 'zustand/vanilla';
import { useStore } from 'zustand';
import { client } from '@/shared/lib/client';
import { toOverrides, withDefaults, withoutDefaults, type Override, type Overrides } from './overrides';

interface CommandPermissionsState {
  appId: string;

  /** Set for the whole app. */
  shared?: Overrides;

  commands?: GuildCommand[];

  /** What commands have on their own, by their ids. */
  ofCommands: Record<string, Overrides>;

  hasFailed: boolean;
}

const EMPTY: CommandPermissionsState = { appId: '', ofCommands: {}, hasFailed: false };

const store = createStore<CommandPermissionsState>(() => EMPTY);

export const useCommandPermissions = () => useStore(store);

export const NO_OVERRIDES: Overrides = {};

/** Gets the commands of an app and who can use them. */
export const loadCommandPermissions = (guildId: string, appId: string) => {
  const change = (changes: Partial<CommandPermissionsState>) => {
    if (store.getState().appId === appId) {
      store.setState(changes);
    }
  };

  const fail = () => change({ hasFailed: true });

  store.setState({ ...EMPTY, appId }, true);

  client.commands
    .getCommandPermissions(appId, guildId, appId)
    .then(({ permissions }) => permissions)
    .catch((error: unknown) => {
      // Nothing was set yet.
      if (error instanceof APIError && error.status === 404) {
        return [];
      }

      throw error;
    })
    .then((permissions) => change({ shared: toOverrides(permissions) }))
    .catch(fail);

  client.commands
    .getForGuild(guildId, appId)
    .then(({ application_commands: commands, permissions }) =>
      change({
        commands: commands.filter((command) => command.application_id === appId),
        ofCommands: Object.fromEntries(permissions.map((entry) => [entry.id, toOverrides(entry.permissions)])),
      }),
    )
    .catch(fail);
};

const toBody = (overrides: Override[]) => overrides.map(({ id, type, permission }) => ({ id, type, permission }));

export const saveSharedPermissions = async (guildId: string, appId: string, overrides: Overrides) => {
  const body = toBody(withoutDefaults(overrides, guildId));
  const { permissions } = await client.commands.setPermissions(appId, guildId, appId, body);

  store.setState({ shared: toOverrides(permissions) });
};

export const saveCommandPermissions = async (
  guildId: string,
  appId: string,
  commandId: string,
  overrides: Overrides,
) => {
  const body = toBody(Object.values(overrides));
  const { permissions } = await client.commands.setPermissions(appId, guildId, commandId, body);

  store.setState(({ ofCommands }) => ({ ofCommands: { ...ofCommands, [commandId]: toOverrides(permissions) } }));
};

/** What's set for the app, with the two that are always there. */
export const getShared = ({ shared }: CommandPermissionsState, guildId: string) => {
  return withDefaults(shared ?? NO_OVERRIDES, guildId);
};
