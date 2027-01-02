import { OverwriteType, type APIOverwrite } from 'discord-api-types/v10';
import { ChannelFlags, Permissions } from '@core/constants';
import { hasChannelFlag, isVocal } from '@core/lib';
import type { Channel, Guild, Member } from '@core/types';
import { ALL_PERMISSIONS, getRolePermissions, limitPermissions, type PermissionOptions } from './guildPermissions';

interface Subject {
  guild: Guild;
  member: Member | undefined;
  userId: string;
  isViewingAsRoles?: boolean;
}

const calculate = (overwrites: APIOverwrite[], { guild, member, userId, ...options }: Subject) => {
  const base = getRolePermissions(guild, member, userId, options);

  if (base === ALL_PERMISSIONS) {
    return base;
  }

  const everyone = overwrites.filter(({ id }) => id === guild.id);
  const roles = overwrites.filter(({ id, type }) => type === OverwriteType.Role && member?.roles.includes(id));
  const user = overwrites.filter(({ id, type }) => type === OverwriteType.Member && id === userId);

  // Later ones win. In each group a role that allows wins over one that denies.
  return [everyone, roles, user].reduce((all, group) => {
    const denied = group.reduce((bits, { deny }) => bits | BigInt(deny), 0n);
    const allowed = group.reduce((bits, { allow }) => bits | BigInt(allow), 0n);

    return (all & ~denied) | allowed;
  }, base);
};

/**
 * Unreads check every channel of a server. The overwrites stay the same object while other parts of a channel change, so
 * they're the key.
 */
const cache = new WeakMap<APIOverwrite[], Subject & { permissions: bigint }>();

const calculateOnce = (overwrites: APIOverwrite[] | undefined, subject: Subject) => {
  if (!overwrites) {
    return calculate([], subject);
  }

  const cached = cache.get(overwrites);

  if (
    cached?.guild === subject.guild &&
    cached.member === subject.member &&
    cached.userId === subject.userId &&
    cached.isViewingAsRoles === subject.isViewingAsRoles
  ) {
    return cached.permissions;
  }

  const permissions = calculate(overwrites, subject);

  cache.set(overwrites, { ...subject, permissions });

  return permissions;
};

/** For threads, use `getThreadPermissions` with what this gives for the channel they're in. */
export const getChannelPermissions = (
  guild: Guild,
  channel: Channel,
  member: Member | undefined,
  userId: string,
  options: PermissionOptions = {},
) => {
  if (hasChannelFlag(channel, ChannelFlags.IsScheduledForDeletion)) {
    return 0n;
  }

  const { isViewingAsRoles } = options;
  const permissions = calculateOnce(channel.permission_overwrites, { guild, member, userId, isViewingAsRoles });

  return limitPermissions(permissions, guild, member, userId, options);
};

export const canViewChannel = (
  guild: Guild,
  channel: Channel,
  member: Member | undefined,
  userId: string,
  options?: PermissionOptions,
) => {
  return Boolean(getChannelPermissions(guild, channel, member, userId, options) & Permissions.ViewChannel);
};

/** Whether someone who just joined has it, without any role. */
export const canEveryone = (guild: Guild, channel: Channel, permission: bigint) => {
  const member = { roles: [] } as unknown as Member;

  return (calculate(channel.permission_overwrites ?? [], { guild, member, userId: '' }) & permission) === permission;
};

/** Channels that not everyone can see, or join, get a lock on their icon. */
export const isRestricted = (guild: Guild, channel: Channel) => {
  const everyone = channel.permission_overwrites?.find(({ id }) => id === guild.id);
  const needed = Permissions.ViewChannel | (isVocal(channel) ? Permissions.Connect : 0n);

  return Boolean(BigInt(everyone?.deny ?? 0) & needed);
};
