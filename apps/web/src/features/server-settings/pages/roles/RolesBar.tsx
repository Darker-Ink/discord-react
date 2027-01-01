import { getSortedRoles, isEqual } from '@discord/core';
import { useStore } from 'zustand';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { roleLinksDraft, savedLinksStore } from './lib/roleLinks';
import { useEditedRoles } from './hooks/useEditedRoles';
import { resetRoles, roleOrderDraft, rolesDraft, toSavedValues } from './lib/rolesDraft';
import { getSaveError, saveRoles } from './lib/saveRoles';

const useHasNewOrder = () => {
  const guild = useOpenGuild();
  const roles = useEditedRoles(guild);
  const { order } = roleOrderDraft.useState().changes;

  return order !== undefined && getSortedRoles(guild).some(({ id }, index) => id !== roles[index]?.id);
};

const useHasNewLinks = () => {
  const saved = useStore(savedLinksStore);
  const { changes } = roleLinksDraft.useState();

  return Object.entries(changes).some(([roleId, requirements]) => !isEqual(requirements, saved[roleId] ?? []));
};

const useHasChanges = () => {
  const guild = useOpenGuild();
  const hasRoleChanges = rolesDraft.useHasChanges(toSavedValues(guild));
  const hasNewOrder = useHasNewOrder();

  const hasNewLinks = useHasNewLinks();

  return hasRoleChanges || hasNewOrder || hasNewLinks;
};

const Bar = () => {
  const guild = useOpenGuild();
  const roles = useEditedRoles(guild);
  const hasNewOrder = useHasNewOrder();
  const { changes: links } = roleLinksDraft.useState();
  const { isSaving, error } = rolesDraft.useState();

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      errorMessage={getSaveError(error)}
      onSave={() => void saveRoles(guild, roles, hasNewOrder, links)}
      onReset={resetRoles}
    />
  );
};

export const rolesChanges = { useHasChanges, Bar };
