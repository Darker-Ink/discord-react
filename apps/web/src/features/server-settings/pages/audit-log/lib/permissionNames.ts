import { Permissions } from '@discord/core';
import { intl, t, type PlainMessage } from '@discord/i18n';
import { PERMISSION_NAMES, type PermissionKey } from '@/shared/lib/permissionNames';
import type { AuditTarget } from './types';

/** In one channel they're only about that one. */
const CHANNEL_NAMES: Partial<Record<PermissionKey, PlainMessage>> = {
  ManageChannels: t.MANAGE_CHANNEL,
  ViewChannel: t.VIEW_CHANNEL,
};

const toBits = (value: unknown) => BigInt(typeof value === 'string' ? value : 0);

/** The permissions that are in `value` and not in `other`. Both come as strings. */
export const getAddedPermissions = (value: unknown, other: unknown) => {
  const added = toBits(value) & ~toBits(other);

  return (Object.keys(Permissions) as PermissionKey[]).filter((name) => added & Permissions[name]);
};

/** Undefined for ones that Discord doesn't name here. */
export const getPermissionName = (name: string, target: AuditTarget) => {
  const isOfChannel = target === 'channel' || target === 'channelOverwrite';

  const message =
    (isOfChannel ? CHANNEL_NAMES[name as PermissionKey] : undefined) ?? PERMISSION_NAMES[name as PermissionKey];

  return message && intl.string(message);
};
