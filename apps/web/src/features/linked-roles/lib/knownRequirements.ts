import type { CheckedRequirement } from '@discord/core';
import { client } from '@/shared/lib/client';

/** What roles ask for, by role. That's the same for everyone who has one, so it's only loaded once. */
const known = new Map<string, CheckedRequirement[][]>();

export const getKnownRequirements = (roleId: string) => known.get(roleId);

export const loadRequirements = async (guildId: string, roleId: string) => {
  if (!known.has(roleId)) {
    known.set(roleId, await client.roles.checkRequirements(guildId, roleId));
  }
};
