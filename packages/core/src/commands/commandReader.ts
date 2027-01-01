import { ApplicationCommandType, ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { hasAgeGroup, isAgeGated } from '@core/account';
import { AgeGatedFeature, ChannelType, Permissions } from '@core/constants';
import { isThread, keyById } from '@core/lib';
import type { PermissionReader } from '@core/permissions';
import { getCommandSourceKey, type Stores } from '@core/stores';
import type { Channel, Command, CommandApplication, CommandSource } from '@core/types';
import { isNsfwChannel } from '@core/unreads';
import { getUserSetting } from '@core/userSettings';
import { canUseCommand, type CommandPlace } from './canUseCommand';

type UsedStores = Pick<
  Stores,
  'account' | 'channels' | 'commands' | 'currentUser' | 'guilds' | 'userSettings' | 'users'
>;

/** Where the commands of a channel come from, besides the user's own apps. DMs with people have none. */
export const getChannelSource = (
  { id, type, guild_id: guildId, recipient_ids: recipientIds }: Channel,
  users: UsedStores['users'],
): CommandSource | undefined => {
  if (guildId) {
    return { type: 'guild', id: guildId };
  }

  const isBotChannel = type === ChannelType.DM && users.getState().users[recipientIds?.[0] ?? '']?.bot;

  return isBotChannel ? { type: 'channel', id } : undefined;
};

/** Answers which commands the user can use, from what's in the stores when it's asked. */
export const createCommandReader = (stores: UsedStores, permissions: PermissionReader) => {
  const { account, channels, commands, currentUser, guilds, userSettings, users } = stores;

  const getCommands = (source: CommandSource) => commands.getState().commands[getCommandSourceKey(source)];

  const getContext = (channel: Channel, application: CommandApplication) => {
    if (channel.guild_id) {
      return InteractionContextType.Guild;
    }

    const isItsChannel = channel.type === ChannelType.DM && channel.recipient_ids?.[0] === application.bot?.id;

    return isItsChannel ? InteractionContextType.BotDM : InteractionContextType.PrivateChannel;
  };

  const allowsNsfw = (channel: Channel, parent: Channel | undefined) => {
    const { user } = currentUser.getState();

    if (!user?.nsfw_allowed) {
      return false;
    }

    if (channel.guild_id) {
      return isNsfwChannel(channel, parent, guilds.getState().guilds[channel.guild_id]);
    }

    const needsAgeCheck = isAgeGated(account.getState(), AgeGatedFeature.NsfwCommands) && !hasAgeGroup(user);

    return !needsAgeCheck && getUserSetting(userSettings.getState().settings, 'viewNsfwCommands');
  };

  const getPlace = (channel: Channel): Omit<CommandPlace, 'context'> => {
    const { guild_id: guildId = '' } = channel;
    const parent = isThread(channel) ? channels.getState().channels[channel.parent_id ?? ''] : undefined;
    const channelId = (parent ?? channel).id;
    const { member, isViewingAsRoles = false } = permissions.getViewer(guildId);
    const canWrite = parent ? Permissions.SendMessagesInThreads : Permissions.SendMessages;

    return {
      channelId,
      guildId: channel.guild_id,
      permissions: permissions.getChannel(channelId),

      hasAccess: permissions.canInChannel(
        channelId,
        Permissions.ViewChannel | Permissions.UseApplicationCommands | canWrite,
      ),

      roleIds: member?.roles ?? [],
      isViewingAsRoles,
      allowsNsfw: allowsNsfw(channel, parent),
    };
  };

  const withBot = (application: CommandApplication): CommandApplication => ({
    ...application,
    bot: application.bot ?? users.getState().users[application.bot_id ?? ''],
  });

  /** Every app that has commands in a channel, in Discord's order. Not all of them can be used. */
  const getApplications = (channelId: string) => {
    const channel = channels.getState().channels[channelId];
    const source = channel && getChannelSource(channel, users);

    return {
      installed: ((source && getCommands(source)?.index?.applications) ?? []).map(withBot),
      own: (getCommands({ type: 'user' })?.index?.applications ?? []).map(withBot),
    };
  };

  return {
    getApplications,

    /** Every command in a channel, with its app, also the ones that the user can't use. Load them first. */
    getKnown: (channelId: string) => {
      const channel = channels.getState().channels[channelId];
      const source = channel && getChannelSource(channel, users);
      const indexes = [getCommands({ type: 'user' })?.index, source && getCommands(source)?.index];

      return {
        commands: indexes.flatMap((index) => index?.commands ?? []),
        applications: indexes.flatMap((index) => index?.applications ?? []).map(withBot),
      };
    },

    /** Whether the user has to add an app before they can use its commands. */
    isMissing: (channelId: string, { application_id: applicationId, integration_types: types }: Command) => {
      const { installed, own } = getApplications(channelId);

      return (
        types?.includes(ApplicationIntegrationType.UserInstall) !== false &&
        ![...installed, ...own].some(({ id }) => id === applicationId)
      );
    },

    /**
     * Commands in a channel that the user can use, with their apps. Load them first. With an app's id also the ones of that
     * app, which the user can add when they use it.
     */
    getUsable: (channelId: string, type = ApplicationCommandType.ChatInput, applicationId?: string) => {
      const channel = channels.getState().channels[channelId];
      const source = channel && getChannelSource(channel, users);

      if (!channel) {
        return { applications: [], commands: [], isLoading: false };
      }

      const own = getCommands({ type: 'user' });
      const installed = source && getCommands(source);
      const extra = applicationId ? getCommands({ type: 'application', id: applicationId }) : undefined;
      const place = getPlace(channel);
      const guildIds = new Set(installed?.index?.applications.map(({ id }) => id));
      const userIds = new Set(own?.index?.applications.map(({ id }) => id));
      const isInstalled = applicationId !== undefined && (guildIds.has(applicationId) || userIds.has(applicationId));

      if (applicationId && !isInstalled) {
        userIds.add(applicationId);
      }

      // The user's own ones come last, so they win.
      const indexes = [isInstalled ? undefined : extra?.index, installed?.index, own?.index];
      const all = Object.values(keyById(indexes.flatMap((index) => index?.commands ?? [])));
      const applications = keyById(indexes.flatMap((index) => index?.applications ?? []).map(withBot));

      const usable = all.filter((command) => {
        const application = applications[command.application_id];

        return (
          command.type === type &&
          application &&
          canUseCommand(
            command,
            application,
            { ...place, context: getContext(channel, application) },
            { isInGuild: guildIds.has(application.id), isWithUser: userIds.has(application.id) },
          )
        );
      });

      const usedIds = new Set(usable.map((command: Command) => command.application_id));

      return {
        commands: usable,
        applications: Object.values(applications).filter(({ id }) => usedIds.has(id)),
        isLoading: [own, installed, isInstalled ? undefined : extra].some((loaded) => loaded?.status === 'loading'),
      };
    },
  };
};
