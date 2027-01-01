import { PermissionFlagsBits } from 'discord-api-types/v10';
import { intl, t, type PlainMessage } from '@discord/i18n';

interface RiskyPermission {
  name: PlainMessage;

  /** Turning on Community has other names for some. */
  communityName?: PlainMessage;

  bit: bigint;
}

/** discord-api-types doesn't have this one yet. */
const MANAGE_OFFICIAL_MESSAGES = 1n << 53n;

/** What members of a public server shouldn't all be able to do, in the order it's listed. */
const RISKY_PERMISSIONS: RiskyPermission[] = [
  { name: t.ADMINISTRATOR, bit: PermissionFlagsBits.Administrator },
  { name: t.KICK_MEMBERS, bit: PermissionFlagsBits.KickMembers },
  { name: t.BAN_MEMBERS, bit: PermissionFlagsBits.BanMembers },
  { name: t.MANAGE_SERVER, bit: PermissionFlagsBits.ManageGuild },
  { name: t.MANAGE_CHANNELS, bit: PermissionFlagsBits.ManageChannels },
  { name: t.MANAGE_ROLES, bit: PermissionFlagsBits.ManageRoles },
  { name: t.MANAGE_MESSAGES, bit: PermissionFlagsBits.ManageMessages },
  {
    name: t.MANAGE_EXPRESSIONS,
    communityName: t.ENABLE_COMMUNITY_MODAL_EVERYONE_ROLE_PERMISSION_MANAGE_EMOJI,
    bit: PermissionFlagsBits.ManageGuildExpressions,
  },
  {
    name: t.CREATE_EXPRESSIONS,
    communityName: t.ENABLE_COMMUNITY_MODAL_EVERYONE_ROLE_PERMISSION_CREATE_EMOJI,
    bit: PermissionFlagsBits.CreateGuildExpressions,
  },
  { name: t.MANAGE_EVENTS, bit: PermissionFlagsBits.ManageEvents },
  { name: t.CREATE_EVENTS, bit: PermissionFlagsBits.CreateEvents },
  { name: t.MODERATE_MEMBERS_PERMISSION_INTERNAL, bit: PermissionFlagsBits.ModerateMembers },
  { name: t.ROLE_PERMISSIONS_MANAGE_OFFICIAL_MESSAGES, bit: MANAGE_OFFICIAL_MESSAGES },
  {
    name: t.ENABLE_COMMUNITY_MODAL_EVERYONE_ROLE_PERMISSION_MENTION_EVERYONE,
    bit: PermissionFlagsBits.MentionEveryone,
  },
];

const ALL_RISKY = RISKY_PERMISSIONS.reduce((all, { bit }) => all | bit, 0n);

export const hasAllRiskyPermissions = (permissions: bigint) => (permissions & ALL_RISKY) === ALL_RISKY;

const hasBit = (permissions: string, bit: bigint) => (BigInt(permissions) & bit) !== 0n;

export const hasRiskyPermissions = (permissions: string) => hasBit(permissions, ALL_RISKY);

export const removeRiskyPermissions = (permissions: string) => String(BigInt(permissions) & ~ALL_RISKY);

/** The names of the risky permissions, split by whether they're on. */
export const splitRiskyPermissions = (permissions: string, isCommunitySetup = false) => {
  const isEnabled = ({ bit }: RiskyPermission) => hasBit(permissions, bit);

  const getName = ({ name, communityName }: RiskyPermission) =>
    intl.string(isCommunitySetup && communityName ? communityName : name);

  return {
    enabled: RISKY_PERMISSIONS.filter(isEnabled).map(getName),
    disabled: RISKY_PERMISSIONS.filter((permission) => !isEnabled(permission)).map(getName),
  };
};
