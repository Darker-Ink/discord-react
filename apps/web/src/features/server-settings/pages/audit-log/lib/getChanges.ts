import { intl, t, type PlainMessage } from '@discord/i18n';
import { ApplicationCommandPermissionType } from 'discord-api-types/v10';
import { getUserTag } from '@/shared/lib/names';
import { findChannelName, findRoleName, findUser, type AuditData } from './auditData';
import { getChangeRule, isChangeShown } from './changes';
import { expandChange } from './expandChange';
import { getPermissionName } from './permissionNames';
import type { AuditChange, AuditEntry, AuditMessage } from './types';

/** A change with the sentence for it. */
export interface ShownChange extends AuditChange {
  message: AuditMessage;

  /** Who or where it's about, when the sentence says so. */
  subtarget?: string;

  /** What's listed under the sentence. */
  list?: string[];
}

interface CommandPermission {
  id: string;
  type: ApplicationCommandPermissionType;
}

/** This id stands for all channels of a server. */
const getAllChannelsId = (guildId: string) => String(BigInt(guildId) - 1n);

const getPermissionSubject = ({ oldValue, newValue }: AuditChange, data: AuditData) => {
  const { id, type } = (newValue ?? oldValue) as CommandPermission;

  switch (type) {
    case ApplicationCommandPermissionType.Role:
      return findRoleName(data, id) ?? id;

    case ApplicationCommandPermissionType.User: {
      const user = findUser(data, id);

      return user ? getUserTag(user) : id;
    }

    default:
      return id === getAllChannelsId(data.guild.id) ? intl.string(t.ALL_CHANNELS) : (findChannelName(id) ?? id);
  }
};

const ADDED_FLAGS: Partial<Record<number, PlainMessage>> = {
  1: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_HOME_REMOVE_CHANNEL,
  2: t.PINNED_POST,
  4: t.GUILD_SETTINGS_AUDIT_LOG_ACTIVE_CHANNELS_REMOVE_CHANNEL,
};

const REMOVED_FLAGS: Partial<Record<number, PlainMessage>> = {
  1: t.GUILD_SETTINGS_AUDIT_LOG_GUILD_HOME_UNREMOVE_CHANNEL,
  2: t.UNPINNED_POST,
  4: t.GUILD_SETTINGS_AUDIT_LOG_ACTIVE_CHANNELS_UNREMOVE_CHANNEL,
};

const nameFlags = (flags: unknown, names: typeof ADDED_FLAGS) => {
  return ((flags as number[] | undefined) ?? []).flatMap((flag) => {
    const name = names[flag];

    return name ? intl.string(name) : [];
  });
};

type GetList = (change: AuditChange, entry: AuditEntry, data: AuditData) => string[];

const listPermissions: GetList = ({ newValue }, { target }) => {
  return (newValue as string[]).flatMap((name) => getPermissionName(name, target) ?? []);
};

const listRoles: GetList = ({ newValue }) => ((newValue as { name: string }[] | null) ?? []).map(({ name }) => name);

const LISTS: Partial<Record<string, GetList>> = {
  allow: listPermissions,
  deny: listPermissions,
  reset: listPermissions,
  $add: listRoles,
  $remove: listRoles,

  flags: ({ oldValue, newValue }, { target }) => {
    return target === 'invite' ? [] : [...nameFlags(oldValue, REMOVED_FLAGS), ...nameFlags(newValue, ADDED_FLAGS)];
  },

  role_ids: ({ newValue }, _, data) => {
    return ((newValue as string[] | null) ?? []).flatMap((id) => findRoleName(data, id) ?? []);
  },
};

/** What there is to read about an entry. */
export const getChanges = (entry: AuditEntry, data: AuditData) =>
  entry.changes
    .flatMap((change) => expandChange(change, entry))
    .filter(({ key }) => isChangeShown(entry, key))
    .flatMap((change): ShownChange[] => {
      const message = getChangeRule(entry, change.key)?.(change);

      return message
        ? [
            {
              ...change,
              message,
              list: LISTS[change.key]?.(change, entry, data),

              subtarget:
                entry.target === 'applicationCommand' && change.key !== 'reason'
                  ? getPermissionSubject(change, data)
                  : undefined,
            },
          ]
        : [];
    });

/** Whether the entry opens. Like in Discord, it can turn out empty. */
export const hasChanges = (entry: AuditEntry) => {
  return entry.changes.flatMap((change) => expandChange(change, entry)).some(({ key }) => isChangeShown(entry, key));
};
