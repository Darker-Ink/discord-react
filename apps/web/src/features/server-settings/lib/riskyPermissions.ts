import { PermissionFlagsBits } from 'discord-api-types/v10';

/** What members of a public server shouldn't all be able to do, in the order it's listed. */
const RISKY_PERMISSIONS = [
  { name: 'Administrator', bit: PermissionFlagsBits.Administrator },
  { name: 'Kick Members', bit: PermissionFlagsBits.KickMembers },
  { name: 'Ban Members', bit: PermissionFlagsBits.BanMembers },
  { name: 'Manage Server', bit: PermissionFlagsBits.ManageGuild },
  { name: 'Manage Channels', bit: PermissionFlagsBits.ManageChannels },
  { name: 'Manage Roles', bit: PermissionFlagsBits.ManageRoles },
  { name: 'Manage Messages', bit: PermissionFlagsBits.ManageMessages },
  { name: 'Manage Expressions', bit: PermissionFlagsBits.ManageGuildExpressions },
  { name: 'Create Expressions', bit: PermissionFlagsBits.CreateGuildExpressions },
  { name: 'Manage Events', bit: PermissionFlagsBits.ManageEvents },
  { name: 'Create Events', bit: PermissionFlagsBits.CreateEvents },
  { name: 'Moderate Members', bit: PermissionFlagsBits.ModerateMembers },
  { name: 'Mention @everyone', bit: PermissionFlagsBits.MentionEveryone },
];

const ALL_RISKY = RISKY_PERMISSIONS.reduce((all, { bit }) => all | bit, 0n);

const hasBit = (permissions: string, bit: bigint) => (BigInt(permissions) & bit) !== 0n;

export const hasRiskyPermissions = (permissions: string) => hasBit(permissions, ALL_RISKY);

export const removeRiskyPermissions = (permissions: string) => String(BigInt(permissions) & ~ALL_RISKY);

/** The names of the risky permissions, split by whether they're on. */
export const splitRiskyPermissions = (permissions: string) => {
  const isEnabled = ({ bit }: { bit: bigint }) => hasBit(permissions, bit);
  const getName = ({ name }: { name: string }) => name;

  return {
    enabled: RISKY_PERMISSIONS.filter(isEnabled).map(getName),
    disabled: RISKY_PERMISSIONS.filter((permission) => !isEnabled(permission)).map(getName),
  };
};
