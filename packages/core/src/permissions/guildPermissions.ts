import { GuildMFALevel } from 'discord-api-types/v10';
import { ELEVATED_PERMISSIONS, MemberFlags, Permissions } from '@core/constants';
import { isLurking } from '@core/guilds/lurking';
import type { Guild, Member } from '@core/types';

/** Newer permissions than this client knows are in it too. */
export const ALL_PERMISSIONS = (1n << 64n) - 1n;

/** What's left while someone is timed out, only looks around, or didn't pass the server's membership screening yet. */
const READ_ONLY = Permissions.ViewChannel | Permissions.ReadMessageHistory;

/** What's left when AutoMod doesn't like someone's name, bio or tag. */
const QUARANTINED = READ_ONLY | Permissions.ChangeNickname;

const QUARANTINE_FLAGS =
  MemberFlags.AutomodQuarantinedBio |
  MemberFlags.AutomodQuarantinedUsernameOrGuildNickname |
  MemberFlags.AutoModQuarantinedGuildTag;

/** For people who only came to a voice channel. */
const GUEST =
  Permissions.ViewChannel |
  Permissions.SendMessages |
  Permissions.SendMessagesInThreads |
  Permissions.Connect |
  Permissions.Speak |
  Permissions.Stream |
  Permissions.UseVAD |
  Permissions.UseEmbeddedActivities |
  Permissions.UseExternalApps |
  Permissions.UseExternalEmojis |
  Permissions.UseExternalSounds |
  Permissions.UseExternalStickers |
  Permissions.UseSoundboard |
  Permissions.EmbedLinks |
  Permissions.AttachFiles |
  Permissions.AddReactions;

export interface PermissionOptions {
  /** The member has other roles than the user really has, see `viewAsRoles`. The owner is one of many then. */
  isViewingAsRoles?: boolean;

  /** The user has no two-factor authentication. Leave it out for other people, nobody knows it about them. */
  lacksMfa?: boolean;
}

const isTimedOut = ({ communication_disabled_until: until }: Member) => {
  return Boolean(until) && Date.parse(until!) > Date.now();
};

export const isOwner = (guild: Guild, userId: string, { isViewingAsRoles }: PermissionOptions) => {
  return guild.owner_id === userId && !isViewingAsRoles;
};

/** What the roles give, before anything takes some of it away. */
export const getRolePermissions = (
  guild: Guild,
  member: Member | undefined,
  userId: string,
  options: PermissionOptions,
) => {
  if (isOwner(guild, userId, options)) {
    return ALL_PERMISSIONS;
  }

  // The @everyone role has the server's id.
  const roleIds = [guild.id, ...(member?.roles ?? [])];
  const permissions = roleIds.reduce((all, id) => all | BigInt(guild.roles[id]?.permissions ?? 0), 0n);

  return permissions & Permissions.Administrator ? ALL_PERMISSIONS : permissions;
};

const getMemberLimit = (member: Member, isAdministrator: boolean) => {
  const flags = member.flags ?? 0;
  let limit = ALL_PERMISSIONS;

  if (!isAdministrator && flags & QUARANTINE_FLAGS) {
    limit &= QUARANTINED;
  }

  if (member.pending || (!isAdministrator && isTimedOut(member))) {
    limit &= READ_ONLY;
  }

  return flags & MemberFlags.IsGuest ? limit & GUEST : limit;
};

/** Takes away what someone can't do right now, whatever roles they have. */
export const limitPermissions = (
  permissions: bigint,
  guild: Guild,
  member: Member | undefined,
  userId: string,
  options: PermissionOptions,
) => {
  const isLimited = member && !isOwner(guild, userId, options);
  const isAdministrator = Boolean(permissions & Permissions.Administrator);
  const limited = isLimited ? permissions & getMemberLimit(member, isAdministrator) : permissions;

  const allowed = isLurking(guild, member) ? limited & READ_ONLY : limited;

  return options.lacksMfa && guild.mfa_level === GuildMFALevel.Elevated ? allowed & ~ELEVATED_PERMISSIONS : allowed;
};

/** The permissions someone has in a server, before channel overwrites. */
export const getGuildPermissions = (
  guild: Guild,
  member: Member | undefined,
  userId: string,
  options: PermissionOptions = {},
) => {
  return limitPermissions(getRolePermissions(guild, member, userId, options), guild, member, userId, options);
};
