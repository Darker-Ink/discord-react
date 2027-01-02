import { updateMember } from '@/features/moderation';
import { client } from '@/shared/lib/client';

/** What they have right now, also when it changed since the profile was drawn. */
const getRoleIds = (guildId: string, userId: string) => {
  return client.stores.members.getState().members[guildId]?.[userId]?.roles ?? [];
};

export const giveRole = (guildId: string, userId: string, roleId: string) => {
  const roles = [...new Set([...getRoleIds(guildId, userId), roleId])];

  return updateMember(guildId, userId, { roles });
};

export const takeRole = (guildId: string, userId: string, roleId: string) => {
  return updateMember(guildId, userId, { roles: getRoleIds(guildId, userId).filter((id) => id !== roleId) });
};
