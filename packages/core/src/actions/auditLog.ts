import type { APIAuditLog, AuditLogEvent } from 'discord-api-types/v10';
import { Routes } from '@core/constants';
import type { ActionContext } from './context';

export interface AuditLogFilter {
  /** Who did it. */
  userId?: string;

  action?: AuditLogEvent;

  /** Who or what it was done to. */
  targetId?: string;

  /** The last entry of the page before. */
  before?: string;

  limit?: number;
}

const PAGE_SIZE = 50;

export const createAuditLogActions = ({ rest }: ActionContext) => ({
  /** Newest first, with everyone and everything that's in the entries. There's more when the page is full. */
  getPage: async (guildId: string, filter: AuditLogFilter = {}) => {
    const { userId, action, targetId, before, limit = PAGE_SIZE } = filter;

    const log = await rest.get<APIAuditLog>(Routes.guilds.auditLog(guildId), {
      query: { limit, before, user_id: userId, action_type: action, target_id: targetId },
    });

    return { ...log, hasMore: log.audit_log_entries.length === limit };
  },
});
