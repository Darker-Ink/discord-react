import type { Role } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { showToast } from 'discord-mana';
import { updateMember } from '@/features/moderation';
import { client } from '@/shared/lib/client';

/** What they have right now, also when it changed since the profile was drawn. */
const getRoleIds = (guildId: string, userId: string) => {
  return client.stores.members.getState().members[guildId]?.[userId]?.roles ?? [];
};

/** People get these by connecting an account, and give them back themselves. */
export const isLinkedRole = ({ tags }: Pick<Role, 'tags'>) => tags?.guild_connections === null;

export const leaveLinkedRole = async (guildId: string, roleId: string) => {
  try {
    await client.roles.unclaim(guildId, roleId);
  } catch {
    showToast({ text: intl.string(t.ERROR_OCCURRED_TRY_AGAIN), variant: 'critical' });
  }
};

export const giveRole = (guildId: string, userId: string, roleId: string) => {
  const roles = [...new Set([...getRoleIds(guildId, userId), roleId])];

  return updateMember(guildId, userId, { roles });
};

export const takeRole = (guildId: string, userId: string, roleId: string) => {
  return updateMember(guildId, userId, { roles: getRoleIds(guildId, userId).filter((id) => id !== roleId) });
};
