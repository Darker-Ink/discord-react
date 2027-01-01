import type { APIApplicationCommand, APIApplicationCommandPermission } from 'discord-api-types/v10';
import type { ActionContext } from '@core/actions/context';
import type { InteractionSender } from '@core/actions/interactions';
import type { SendQueue } from '@core/actions/messages/createSendQueue';
import type { SettingsActions } from '@core/actions/settings';
import type { Uploader } from '@core/actions/uploads';
import { createCommandReader, getBuiltInCommands, getChannelSource } from '@core/commands';
import { Routes } from '@core/constants';
import { createAutocompleter } from './createAutocompleter';
import { createBuiltInRunner, type BuiltInTools } from './createBuiltInRunner';
import { createCommandExecutor } from './createCommandExecutor';
import { createCommandLoader } from './createCommandLoader';

/** What a server set for a command, or for all commands of the app when it has the app's id. */
export interface GuildCommandPermissions {
  id: string;
  application_id: string;
  guild_id: string;
  permissions: APIApplicationCommandPermission[];
}

/** A command as the settings of a server get it. */
export type GuildCommand = APIApplicationCommand & { name_localized?: string; description_localized?: string };

interface CommandTools {
  sender: InteractionSender;
  uploader: Uploader;
  queue: SendQueue;
  recordUse: SettingsActions['recordUse'];
  requestMembers: (guildId: string, userIds: string[]) => void;
  builtInTools: BuiltInTools;
}

/** The commands of apps. */
export const createCommandActions = (
  context: ActionContext,
  { requestMembers, builtInTools, ...tools }: CommandTools,
) => {
  const { rest, stores, permissions } = context;
  const load = createCommandLoader(context, requestMembers);

  return {
    ...createCommandExecutor(context, tools),

    /** Puts commands in the store, if they aren't there or changed. Call it often, like when `/` is typed. */
    load,

    /** Everything that can be used in a channel. */
    loadForChannel: async (channelId: string) => {
      const channel = stores.channels.getState().channels[channelId];
      const source = channel && getChannelSource(channel, stores.users);

      await Promise.all([load({ type: 'user' }), source && load(source)]);
    },

    ...createCommandReader(stores, permissions),

    /** The names of Discord's own commands that can be used in a channel. What they take is in `BUILT_IN_COMMANDS`. */
    getBuiltIns: (channelId: string) => getBuiltInCommands(channelId, stores, permissions),

    runBuiltIn: createBuiltInRunner(context, builtInTools),

    autocomplete: createAutocompleter(context, tools.sender),

    getPermissions: (applicationId: string, guildId: string) => {
      return rest.get<GuildCommandPermissions[]>(Routes.applications.commandPermissions(applicationId, guildId));
    },

    /** All commands of an app in a server, with what the server set for them. */
    getForGuild: (guildId: string, applicationId: string) => {
      return rest.get<{ application_commands: GuildCommand[]; permissions: GuildCommandPermissions[] }>(
        Routes.guilds.applicationCommand(guildId, applicationId),
      );
    },

    /** Discord doesn't know it when nothing was set. `commandId` is as for `setPermissions`. */
    getCommandPermissions: (applicationId: string, guildId: string, commandId: string) => {
      return rest.get<GuildCommandPermissions>(
        Routes.applications.ownCommandPermissions(applicationId, guildId, commandId),
      );
    },

    /** `commandId` is the app's id for all commands that don't have their own. */
    setPermissions: (
      applicationId: string,
      guildId: string,
      commandId: string,
      changed: APIApplicationCommandPermission[],
    ) => {
      return rest.put<GuildCommandPermissions>(
        Routes.applications.ownCommandPermissions(applicationId, guildId, commandId),
        { body: { permissions: changed } },
      );
    },
  };
};
