import type { Guild } from '@discord/core';
import { useMemo } from 'react';
import { getEditedRoles, roleOrderDraft, rolesDraft } from '@/features/server-settings/pages/roles/lib/rolesDraft';

/** All roles with the changes that aren't saved yet, highest first. @everyone is the last one. */
export const useEditedRoles = (guild: Guild) => {
  const { changes } = rolesDraft.useState();
  const { order } = roleOrderDraft.useState().changes;

  return useMemo(() => getEditedRoles(guild, changes, order), [guild, changes, order]);
};
