import type { RoleRequirement } from '@discord/core';
import { useStore } from 'zustand';
import {
  readLinks,
  roleLinksDraft,
  savedLinksStore,
  toRequirements,
  type LinkMode,
} from '@/features/server-settings/pages/roles/lib/roleLinks';

/** The accounts a role needs, with the changes that aren't saved yet. */
export const useRoleLinks = (roleId: string) => {
  const saved = useStore(savedLinksStore);
  const requirements = roleLinksDraft.useValues(saved)[roleId] ?? [];

  return {
    ...readLinks(requirements),

    change: (links: RoleRequirement[], mode: LinkMode) => {
      roleLinksDraft.change({ [roleId]: toRequirements(links, mode) });
    },
  };
};
