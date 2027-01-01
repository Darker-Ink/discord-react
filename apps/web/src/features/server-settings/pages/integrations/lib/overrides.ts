import { Permissions, type Guild, type GuildCommand } from '@discord/core';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import type { APIApplicationCommandPermission } from 'discord-api-types/v10';
import { client } from '@/shared/lib/client';
import { canInGuild } from '@/shared/lib/guildData';

export type Override = APIApplicationCommandPermission;

/** What's allowed and denied, by `toOverrideKey`. */
export type Overrides = Record<string, Override>;

/** More don't fit on a command. */
export const MAX_OVERRIDES = 100;

export const toOverrideKey = ({ id, type }: Pick<Override, 'id' | 'type'>) => `${id}:${type}`;

export const toOverrides = (permissions: Override[]): Overrides => {
  return Object.fromEntries(permissions.map((override) => [toOverrideKey(override), override]));
};

/** Discord's id for all channels of a server. */
export const getAllChannelsId = (guildId: string) => String(BigInt(guildId) - 1n);

const getEveryone = (guildId: string): Override[] => [
  { id: guildId, type: ApplicationCommandPermissionType.Role, permission: true },
  { id: getAllChannelsId(guildId), type: ApplicationCommandPermissionType.Channel, permission: true },
];

/** For everyone, or for all channels. */
export const isForAll = ({ id }: Pick<Override, 'id'>, guildId: string) => {
  return id === guildId || id === getAllChannelsId(guildId);
};

/** An app always has the two for everyone and all channels. Discord leaves them out while they're allowed. */
export const withDefaults = (overrides: Overrides, guildId: string): Overrides => ({
  ...toOverrides(getEveryone(guildId)),
  ...overrides,
});

/** The ones that say the same as the defaults aren't sent. */
export const withoutDefaults = (overrides: Overrides, guildId: string) => {
  const defaults = toOverrides(getEveryone(guildId));

  return Object.entries(overrides)
    .filter(([key, { permission }]) => defaults[key]?.permission !== permission)
    .map(([, override]) => override);
};

/** Undefined when it says nothing about the user. */
const getOwnOverride = (overrides: Overrides, guildId: string) => {
  const { userId, member } = client.permissions.getViewer(guildId);
  const own = overrides[toOverrideKey({ id: userId, type: ApplicationCommandPermissionType.User })];
  const everyone = overrides[toOverrideKey({ id: guildId, type: ApplicationCommandPermissionType.Role })];

  const ofRoles = (member?.roles ?? []).flatMap((id) => {
    return overrides[toOverrideKey({ id, type: ApplicationCommandPermissionType.Role })] ?? [];
  });

  if (own) {
    return own.permission;
  }

  return ofRoles.length > 0 ? ofRoles.some(({ permission }) => permission) : everyone?.permission;
};

interface AccessOptions {
  guild: Guild;

  /** What's set for the app. */
  shared: Overrides;

  /** What's set for the command. */
  own?: Overrides;

  command?: GuildCommand;
}

/** Whether the user could use the command, or the app's commands. Nobody can change what they can't use. */
export const hasOwnAccess = ({ guild, shared, own, command }: AccessOptions) => {
  if (canInGuild(guild, Permissions.Administrator)) {
    return true;
  }

  const ofCommand = own && getOwnOverride(own, guild.id);

  if (ofCommand !== undefined) {
    return ofCommand;
  }

  const needed = command?.default_member_permissions;

  return (
    getOwnOverride(shared, guild.id) !== false &&
    (needed === null || needed === undefined || (needed !== '0' && canInGuild(guild, BigInt(needed))))
  );
};
