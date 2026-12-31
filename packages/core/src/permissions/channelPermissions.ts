import { OverwriteType, PermissionFlagsBits, type APIOverwrite } from 'discord-api-types/v10';
import { isVocal } from '@core/lib';
import type { Channel, Guild, Member } from '@core/types';

export { PermissionFlagsBits as Permissions } from 'discord-api-types/v10';

const ALL = Object.values(PermissionFlagsBits).reduce((all, bit) => all | bit, 0n);

/** What's left while someone is timed out. */
const TIMED_OUT = PermissionFlagsBits.ViewChannel | PermissionFlagsBits.ReadMessageHistory;

const isTimedOut = ({ communication_disabled_until: until }: Member) =>
  Boolean(until) && Date.parse(until!) > Date.now();

/** The permissions someone has in a server, before channel overwrites. */
export const getGuildPermissions = (guild: Guild, member: Member | undefined, userId: string) => {
  if (guild.owner_id === userId) {
    return ALL;
  }

  // The @everyone role has the server's id.
  const roleIds = [guild.id, ...(member?.roles ?? [])];
  const permissions = roleIds.reduce((all, id) => all | BigInt(guild.roles[id]?.permissions ?? 0), 0n);

  return permissions & PermissionFlagsBits.Administrator ? ALL : permissions;
};

interface Subject {
  guild: Guild;
  member: Member | undefined;
  userId: string;
}

const calculate = (channel: Channel, { guild, member, userId }: Subject) => {
  const base = getGuildPermissions(guild, member, userId);

  if (base === ALL) {
    return ALL;
  }

  const overwrites = channel.permission_overwrites ?? [];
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
 * Unreads check every channel for every message. The overwrites stay the same object while other parts of a channel
 * change, so they're the key.
 */
const cache = new WeakMap<APIOverwrite[], Subject & { permissions: bigint }>();

const calculateOnce = (channel: Channel, subject: Subject) => {
  const { permission_overwrites: overwrites } = channel;
  const cached = overwrites && cache.get(overwrites);

  if (cached?.guild === subject.guild && cached.member === subject.member && cached.userId === subject.userId) {
    return cached.permissions;
  }

  const permissions = calculate(channel, subject);

  if (overwrites) {
    cache.set(overwrites, { ...subject, permissions });
  }

  return permissions;
};

/** For threads, pass the channel they're in. */
export const getChannelPermissions = (guild: Guild, channel: Channel, member: Member | undefined, userId: string) => {
  const permissions = calculateOnce(channel, { guild, member, userId });

  return member && permissions !== ALL && isTimedOut(member) ? permissions & TIMED_OUT : permissions;
};

export const canViewChannel = (guild: Guild, channel: Channel, member: Member | undefined, userId: string) => {
  return Boolean(getChannelPermissions(guild, channel, member, userId) & PermissionFlagsBits.ViewChannel);
};

/** Channels that not everyone can see, or join, get a lock on their icon. */
export const isRestricted = (guild: Guild, channel: Channel) => {
  const everyone = channel.permission_overwrites?.find(({ id }) => id === guild.id);
  const needed = PermissionFlagsBits.ViewChannel | (isVocal(channel) ? PermissionFlagsBits.Connect : 0n);

  return Boolean(BigInt(everyone?.deny ?? 0) & needed);
};
