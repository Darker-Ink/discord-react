import { getSnowflakeTime } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AUDIT_FILTERS } from '@/features/server-settings/pages/audit-log/lib/auditActions';
import type { AuditEntry } from '@/features/server-settings/pages/audit-log/lib/types';

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const findChange = ({ changes }: AuditEntry, key: string) => changes.find((change) => change.key === key);

const getRoleNames = ({ changes }: AuditEntry, key: '$add' | '$remove') =>
  changes
    .filter((change) => change.key === key)
    .flatMap(({ newValue }) => (newValue as { name: string }[] | undefined) ?? [])
    .map(({ name }) => name)
    .join(', ');

const formatLength = (length: number) => {
  // The server and the one who set it don't have the same time.
  const rounded = Math.round(length / MINUTE) * MINUTE;

  if (rounded >= DAY) {
    return intl.formatToPlainString(t.DURATION_DAYS, { days: Math.floor(rounded / DAY) });
  }

  if (rounded >= HOUR) {
    return intl.formatToPlainString(t.DURATION_HOURS, { hours: Math.floor(rounded / HOUR) });
  }

  return rounded >= MINUTE
    ? intl.formatToPlainString(t.DURATION_MINUTES, { minutes: rounded / MINUTE })
    : intl.formatToPlainString(t.DURATION_SECONDS, { seconds: Math.round(length / SECOND) });
};

/** What a moderator did, in a few words. */
export const getLogTitle = (entry: AuditEntry) => {
  if (findChange(entry, 'communication_disabled_until')) {
    return intl.string(t.GUILD_MEMBER_MOD_VIEW_AUDIT_LOG_TIMED_OUT);
  }

  const label = AUDIT_FILTERS.find(({ action }) => action === entry.action)?.label;

  return label && intl.string(label);
};

/** Goes after the title, like how long a timeout is. */
export const getLogContext = (entry: AuditEntry) => {
  const timeout = findChange(entry, 'communication_disabled_until');

  if (timeout) {
    return timeout.newValue
      ? formatLength(Date.parse(String(timeout.newValue)) - getSnowflakeTime(entry.id))
      : intl.string(t.GUILD_COMMUNICATION_DISABLED_REMOVED);
  }

  const hasAdded = findChange(entry, '$add');
  const hasRemoved = findChange(entry, '$remove');

  if (hasAdded && hasRemoved) {
    return intl.string(t.GUILD_MEMBER_MOD_VIEW_ROLES_ADDED_AND_REMOVED_CONTEXT);
  }

  if (hasAdded) {
    return intl.string(t.GUILD_MEMBER_MOD_VIEW_ROLES_ADDED_CONTEXT);
  }

  return hasRemoved ? intl.string(t.GUILD_MEMBER_MOD_VIEW_ROLES_REMOVED_CONTEXT) : undefined;
};

/** The reason, or else which roles it was about. */
export const getLogDetails = (entry: AuditEntry) => {
  const reason = findChange(entry, 'reason')?.newValue;
  const added = getRoleNames(entry, '$add');
  const removed = getRoleNames(entry, '$remove');

  if (reason) {
    return String(reason);
  }

  if (added && removed) {
    return intl.formatToPlainString(t.GUILD_MEMBER_MOD_VIEW_ROLES_ADDED_AND_REMOVED, {
      roleNamesAdded: added,
      roleNamesRemoved: removed,
    });
  }

  if (added) {
    return intl.formatToPlainString(t.GUILD_MEMBER_MOD_VIEW_ROLES_ADDED, { roleNames: added });
  }

  return removed ? intl.formatToPlainString(t.GUILD_MEMBER_MOD_VIEW_ROLES_REMOVED, { roleNames: removed }) : undefined;
};
