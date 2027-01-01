import {
  ChannelType,
  OverwriteType,
  PermissionFlagsBits,
  type APIGuild,
  type APIOverwrite,
} from 'discord-api-types/v10';
import type { MemberOrRole } from '@/shared/components/AudienceModal';
import { isVocal, type ChannelSummary } from '@/shared/lib/channels';

export type GuildInfo = Pick<APIGuild, 'id' | 'owner_id' | 'features'>;

/** The one using the app, in the server the modal is about. */
export interface OwnMember {
  id: string;
  roles: string[];

  /** Everything they can do in the server, as the API gives it. */
  permissions: string;
}

const { Administrator, Connect, ManageChannels, MoveMembers, MuteMembers, SendMessages, ViewChannel } =
  PermissionFlagsBits;

/** What makes someone a moderator of a stage. */
export const STAGE_MODERATOR = ManageChannels | MuteMembers | MoveMembers;

export const hasPermission = (guild: GuildInfo, member: OwnMember, permission: bigint) => {
  const permissions = BigInt(member.permissions);

  return (
    member.id === guild.owner_id || (permissions & Administrator) !== 0n || (permissions & permission) === permission
  );
};

/** What someone needs to use a channel of this type. */
export const getAccessPermissions = (type: ChannelType) => {
  return isVocal(type) || type === ChannelType.GuildCategory ? ViewChannel | Connect : ViewChannel;
};

/** What a role or member can do once an overwrite is added to what they already could. */
export const applyOverwrite = (permissions: bigint, overwrite?: Pick<APIOverwrite, 'allow' | 'deny'>) => {
  return overwrite ? (permissions & ~BigInt(overwrite.deny)) | BigInt(overwrite.allow) : permissions;
};

export const findOverwrite = (channel: ChannelSummary, id: string) => {
  return channel.permission_overwrites?.find((overwrite) => overwrite.id === id);
};

/** Keeps what they could and couldn't do already. */
export const addToOverwrite = (added: APIOverwrite, existing: APIOverwrite | undefined): APIOverwrite => ({
  ...added,
  allow: String(BigInt(existing?.allow ?? 0) | BigInt(added.allow)),
  deny: String(BigInt(existing?.deny ?? 0) & ~BigInt(added.allow)),
});

/** What everyone can do in a channel. `permissions` are those of the @everyone role, which has the server's id. */
export const getEveryonePermissions = (channel: ChannelSummary, guildId: string, permissions: string) => {
  return applyOverwrite(BigInt(permissions), findOverwrite(channel, guildId));
};

export const allowOverwrite = (id: string, type: OverwriteType, permissions: bigint): APIOverwrite => ({
  id,
  type,
  allow: String(permissions),
  deny: '0',
});

/** The id of @everyone is the server's own. */
const denyEveryone = (guildId: string, permissions: bigint): APIOverwrite => ({
  id: guildId,
  type: OverwriteType.Role,
  allow: '0',
  deny: String(permissions),
});

interface PrivateChannelOptions {
  guild: GuildInfo;
  type: ChannelType;
  audience: MemberOrRole[];

  /** Gets access as well, so that they don't lock themselves out. */
  creator?: OwnMember;
}

export const createPrivateOverwrites = ({ guild, type, audience, creator }: PrivateChannelOptions) => {
  const permissions = getAccessPermissions(type);

  const overwrites = [
    denyEveryone(guild.id, permissions),
    ...audience.map((target) => allowOverwrite(target.id, target.type, permissions)),
  ];

  const hasAccess =
    !creator ||
    hasPermission(guild, creator, Administrator) ||
    audience.some(({ id }) => id === creator.id || creator.roles.includes(id));

  return hasAccess ? overwrites : [...overwrites, allowOverwrite(creator.id, OverwriteType.Member, permissions)];
};

/** Only people with more permissions can post in announcement channels. */
export const createReadOnlyOverwrites = (guildId: string) => [denyEveryone(guildId, SendMessages)];

export const createStageModeratorOverwrites = (moderators: MemberOrRole[]) => {
  return moderators.map(({ id, type }) => allowOverwrite(id, type, STAGE_MODERATOR));
};
