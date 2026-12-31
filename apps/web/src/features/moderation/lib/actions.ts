import type { RESTGetAPIGuildPruneCountResult } from 'discord-api-types/v10';
import { request } from '@/shared/lib/request';

export interface BulkResult {
  applied_user_ids: string[];
  unchanged_user_ids: string[];
  failed: unknown[];
}

export const kickMember = (guildId: string, userId: string, reason: string) => {
  return request('DELETE', `/guilds/${guildId}/members/${userId}`, { query: { reason } });
};

export const kickMembers = (guildId: string, userIds: string[], reason: string) => {
  return request<BulkResult>('POST', `/guilds/${guildId}/bulk/kick`, { body: { user_ids: userIds }, reason });
};

export const banMember = (guildId: string, userId: string, deleteMessageSeconds: number, reason: string) => {
  return request('PUT', `/guilds/${guildId}/bans/${userId}`, {
    body: { delete_message_seconds: deleteMessageSeconds },
    reason,
  });
};

/** Runs in the background. The gateway tells when it's done. */
export const banMembers = (guildId: string, userIds: string[], deleteMessageSeconds: number, reason: string) => {
  return request('POST', `/guilds/${guildId}/bulk-ban/v2`, {
    body: { user_ids: userIds, delete_message_seconds: deleteMessageSeconds },
    reason,
  });
};

export const revokeBan = (guildId: string, userId: string) => request('DELETE', `/guilds/${guildId}/bans/${userId}`);

const inSeconds = (seconds: number) => new Date(Date.now() + seconds * 1000).toISOString();

export const timeOutMember = (guildId: string, userId: string, seconds: number, reason: string) => {
  return request('PATCH', `/guilds/${guildId}/members/${userId}`, {
    body: { communication_disabled_until: inSeconds(seconds) },
    reason,
  });
};

export const timeOutMembers = (guildId: string, userIds: string[], seconds: number, reason: string) => {
  return request<BulkResult>('POST', `/guilds/${guildId}/bulk/timeout`, {
    body: { user_ids: userIds, communication_disabled_until: inSeconds(seconds) },
    reason,
  });
};

export const removeTimeout = (guildId: string, userId: string) => {
  return request('PATCH', `/guilds/${guildId}/members/${userId}`, { body: { communication_disabled_until: null } });
};

export const removeTimeouts = (guildId: string, userIds: string[]) => {
  return request<BulkResult>('POST', `/guilds/${guildId}/bulk/timeout`, {
    body: { user_ids: userIds, communication_disabled_until: null },
  });
};

export const editMemberRoles = (guildId: string, userIds: string[], roleIds: string[], action: 'add' | 'remove') => {
  return request<BulkResult>('POST', `/guilds/${guildId}/bulk/role`, {
    body: { role_ids: roleIds, action, user_ids: userIds },
  });
};

export const addMembersToRole = (guildId: string, roleId: string, userIds: string[]) => {
  return request('PATCH', `/guilds/${guildId}/roles/${roleId}/members`, { body: { member_ids: userIds } });
};

export const deleteRole = (guildId: string, roleId: string) => {
  return request('DELETE', `/guilds/${guildId}/roles/${roleId}`);
};

/** A role that's given out by its linked accounts can't be deleted while it still has requirements. */
export const removeRoleRequirements = (guildId: string, roleId: string) => {
  return request('PUT', `/guilds/${guildId}/roles/${roleId}/connections/configuration`, { body: [] });
};

/** The role ids are separated by commas. */
export const estimatePrune = (guildId: string, days: number, roleIds: string) => {
  return request<RESTGetAPIGuildPruneCountResult>('GET', `/guilds/${guildId}/prune`, {
    query: { days, include_roles: roleIds || undefined },
  });
};

export const pruneMembers = (guildId: string, days: number, roleIds: string[]) => {
  return request('POST', `/guilds/${guildId}/prune`, {
    body: { days, compute_prune_count: false, include_roles: roleIds },
  });
};

export const resolveReport = (channelId: string) => request('POST', `/mod-report/${channelId}/close`, { body: {} });
