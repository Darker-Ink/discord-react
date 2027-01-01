import { ApplicationIntegrationType, InteractionContextType } from 'discord-api-types/v10';
import { Permissions } from '@core/constants';
import type { Command, CommandApplication, CommandPermissions } from '@core/types';

export interface CommandPlace {
  context: InteractionContextType;

  /** Missing outside of servers. */
  guildId?: string;

  /** For threads, the channel they're in. */
  channelId: string;

  /** In the channel, or the one that a thread is in. */
  permissions: bigint;

  /** Whether the user can see the channel, use commands in it and write. */
  hasAccess: boolean;

  roleIds: string[];
  isViewingAsRoles: boolean;
  allowsNsfw: boolean;
}

/** An app can be in the server and with the user at once. */
export interface CommandInstalls {
  isInGuild: boolean;
  isWithUser: boolean;
}

/** Discord's id for all channels of a server. */
const getAllChannelsId = (guildId: string) => String(BigInt(guildId) - 1n);

/** Undefined when the permissions don't say anything about it. */
const isChannelAllowed = ({ channels }: CommandPermissions, { guildId = '0', channelId }: CommandPlace) => {
  return channels?.[channelId] ?? channels?.[getAllChannelsId(guildId)];
};

const isUserAllowed = (permissions: CommandPermissions, { guildId = '', roleIds, isViewingAsRoles }: CommandPlace) => {
  const { user, roles = {} } = permissions;

  if (user !== undefined && !isViewingAsRoles) {
    return user;
  }

  const ownRoles = roleIds.filter((id) => id in roles);

  return ownRoles.length > 0 ? ownRoles.some((id) => roles[id]) : roles[guildId];
};

const fitsContext = ({ contexts, dm_permission: inDirectMessages }: Command, { context }: CommandPlace) => {
  if (contexts) {
    return contexts.includes(context);
  }

  return (
    context === InteractionContextType.Guild || (context === InteractionContextType.BotDM && inDirectMessages !== false)
  );
};

const hasDefaultPermissions = ({ default_member_permissions: needed }: Command, { permissions }: CommandPlace) => {
  // Zero means nobody, not everybody.
  return !needed || (needed !== '0' && (permissions & BigInt(needed)) === BigInt(needed));
};

/** What the server set for the command wins over what it set for the app, and over what the app asks for. */
const isAllowedInGuild = (command: Command, application: CommandApplication, place: CommandPlace) => {
  const { permissions = {} } = command;
  const { permissions: shared = {} } = application;
  const isChannelFine = isChannelAllowed(permissions, place) ?? isChannelAllowed(shared, place) ?? true;

  if (!isChannelFine) {
    return false;
  }

  return (
    isUserAllowed(permissions, place) ??
    (isUserAllowed(shared, place) !== false && hasDefaultPermissions(command, place))
  );
};

const supports = ({ integration_types: types }: Command, type: ApplicationIntegrationType) => types?.includes(type);

export const canUseCommand = (
  command: Command,
  application: CommandApplication,
  place: CommandPlace,
  { isInGuild, isWithUser }: CommandInstalls,
) => {
  if ((command.nsfw && !place.allowsNsfw) || !fitsContext(command, place)) {
    return false;
  }

  const isAdministrator = (place.permissions & Permissions.Administrator) !== 0n;
  const isOwnCommand = isWithUser && supports(command, ApplicationIntegrationType.UserInstall);

  if (!place.guildId || isAdministrator || isOwnCommand) {
    return true;
  }

  const isGuildCommand = isInGuild && (supports(command, ApplicationIntegrationType.GuildInstall) ?? true);

  return (place.hasAccess || !isGuildCommand) && isAllowedInGuild(command, application, place);
};
