import { AuditLogEvent, type APIAuditLogEntry } from 'discord-api-types/v10';
import { getSnowflakeTime, isEqual } from '@discord/core';
import { AUDIT_ACTIONS } from './auditActions';
import type { AuditChange, AuditEntry, AuditOptions } from './types';

const MAX_GAP = 30 * 60 * 1000;
const MAX_GROUP_SIZE = 50;

/** Each of these has something of its own to say, so they stay apart. */
const SINGLE: ReadonlySet<number> = new Set([
  AuditLogEvent.InviteCreate,
  AuditLogEvent.InviteUpdate,
  AuditLogEvent.InviteDelete,
  AuditLogEvent.MessageDelete,
  AuditLogEvent.MessageBulkDelete,
  AuditLogEvent.MessagePin,
  AuditLogEvent.MessageUnpin,
  AuditLogEvent.MemberMove,
  AuditLogEvent.MemberDisconnect,
  AuditLogEvent.ChannelPositionUpdate,
  AuditLogEvent.RolePositionUpdate,
  AuditLogEvent.BotAdd,
  AuditLogEvent.ApplicationCommandPermissionUpdate,
  AuditLogEvent.MemberPrune,
]);

/** Some of what the options say shows like a change. */
const getOptionChanges = (action: number, options: AuditOptions): AuditChange[] => {
  switch (action) {
    case AuditLogEvent.MemberPrune:
      return [{ key: 'prune_delete_days', newValue: options.delete_member_days ?? 1 }];

    case AuditLogEvent.AutoModerationBlockMessage:
      return options.auto_moderation_rule_name
        ? [{ key: 'triggered_rule_name', newValue: options.auto_moderation_rule_name }]
        : [];

    case AuditLogEvent.VoiceChannelStatusCreate:
      return options.status ? [{ key: 'status', newValue: options.status }] : [];

    default:
      return [];
  }
};

const toEntry = (raw: APIAuditLogEntry): AuditEntry[] => {
  const info = AUDIT_ACTIONS[raw.action_type];

  if (!info) {
    return [];
  }

  const options = (raw.options ?? {}) as AuditOptions;
  const time = getSnowflakeTime(raw.id);

  return [
    {
      id: raw.id,
      action: raw.action_type,
      kind: info.kind,
      target: info.target,
      targetId: raw.target_id,
      userId: raw.user_id,
      options,
      start: time,
      end: time,

      changes: [
        ...(raw.reason ? [{ key: 'reason', newValue: raw.reason }] : []),
        ...(raw.changes ?? []).map((change) => ({
          key: change.key,
          oldValue: change.old_value as unknown,
          newValue: change.new_value as unknown,
        })),
        ...getOptionChanges(raw.action_type, options),
      ],
    },
  ];
};

const canJoin = (group: AuditEntry, next: AuditEntry) =>
  !SINGLE.has(next.action) &&
  group.action === next.action &&
  group.targetId === next.targetId &&
  group.userId === next.userId &&
  next.start - group.start < MAX_GAP &&
  isEqual(group.options, next.options);

/** Turns a page of the log into what shows, newest first. What someone did several times in a row is one entry. */
export const groupEntries = (page: APIAuditLogEntry[]) => {
  const groups: AuditEntry[] = [];
  let size = 0;

  for (const entry of page.toReversed().flatMap(toEntry)) {
    const last = groups.at(-1);

    if (last && size < MAX_GROUP_SIZE && canJoin(last, entry)) {
      groups[groups.length - 1] = { ...last, changes: [...last.changes, ...entry.changes], end: entry.start };
      size += 1;
    } else {
      groups.push(entry);
      size = 0;
    }
  }

  return groups.reverse();
};
