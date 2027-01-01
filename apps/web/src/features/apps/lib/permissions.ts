import { Permissions } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { PERMISSION_KEYS, PERMISSION_NAMES, type PermissionKey } from '@/shared/lib/permissionNames';

const KNOWN_KEYS: ReadonlySet<PermissionKey> = new Set(PERMISSION_KEYS);

/** Permissions that Discord has, but that apps can't ask for. */
const CLOSED_PERMISSIONS = (Object.keys(Permissions) as PermissionKey[])
  .filter((key) => !KNOWN_KEYS.has(key))
  .reduce((bits, key) => bits | Permissions[key], 0n);

const NAMES = {
  ...PERMISSION_NAMES,
  ModerateMembers: t.MODERATE_MEMBERS_PERMISSION_INTERNAL,
  ViewCreatorMonetizationAnalytics: t.VIEW_CREATOR_MONETIZATION_ANALYTICS,
};

export const hasClosedPermissions = (permissions: bigint) => (permissions & CLOSED_PERMISSIONS) !== 0n;

export const listPermissions = (permissions: bigint) => {
  return PERMISSION_KEYS.filter((key) => (permissions & Permissions[key]) !== 0n).map((key) => ({
    key,
    bit: Permissions[key],
    name: intl.string(NAMES[key]!),
  }));
};
