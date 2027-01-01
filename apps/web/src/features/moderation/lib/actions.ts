import { request } from '@/shared/lib/request';

/** The count comes through the gateway. */
export const startPruneEstimate = (guildId: string, days: number, roleIds: string[]) => {
  return request('GET', `/guilds/${guildId}/prune/v2`, { query: { days, include_roles: roleIds } });
};
