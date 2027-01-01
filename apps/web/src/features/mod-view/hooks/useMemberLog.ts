import type { Guild } from '@discord/core';
import { useAuditLog } from '@/features/server-settings/pages/audit-log/hooks/useAuditLog';

/** The newest things that were done to someone. */
export const useMemberLog = (guild: Guild, userId: string) => {
  const { entries, data, isLoading, hasError, changeFilter } = useAuditLog(guild, { targetId: userId });

  return { entries, data, isLoading, hasError, refresh: async () => changeFilter({}) };
};
