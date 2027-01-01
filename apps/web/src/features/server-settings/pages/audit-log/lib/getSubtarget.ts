import { OverwriteType } from 'discord-api-types/v10';
import { getSnowflakeTime } from '@discord/core';
import { formatDate } from 'discord-mana';
import { findUser, type AuditData } from './auditData';
import type { AuditEntry } from './types';

/** Whose permissions in a channel they are, or which day of a repeating event. */
export const getSubtarget = ({ options }: AuditEntry, data: AuditData) => {
  if (options.event_exception_id) {
    return formatDate(new Date(getSnowflakeTime(options.event_exception_id)), 'LL');
  }

  if (options.type === String(OverwriteType.Member)) {
    const user = findUser(data, options.id);

    return user?.username ?? options.id;
  }

  return options.role_name;
};
