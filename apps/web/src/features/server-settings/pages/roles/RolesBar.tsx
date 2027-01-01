import { getSortedRoles } from '@discord/core';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useEditedRoles } from './hooks/useEditedRoles';
import { resetRoles, roleOrderDraft, rolesDraft, toSavedValues } from './lib/rolesDraft';
import { getSaveError, saveRoles } from './lib/saveRoles';

const useHasNewOrder = () => {
  const guild = useOpenGuild();
  const roles = useEditedRoles(guild);
  const { order } = roleOrderDraft.useState().changes;

  return order !== undefined && getSortedRoles(guild).some(({ id }, index) => id !== roles[index]?.id);
};

const useHasChanges = () => {
  const guild = useOpenGuild();
  const hasRoleChanges = rolesDraft.useHasChanges(toSavedValues(guild));
  const hasNewOrder = useHasNewOrder();

  return hasRoleChanges || hasNewOrder;
};

const Bar = () => {
  const guild = useOpenGuild();
  const roles = useEditedRoles(guild);
  const hasNewOrder = useHasNewOrder();
  const { isSaving, error } = rolesDraft.useState();

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      errorMessage={getSaveError(error)}
      onSave={() => void saveRoles(guild, roles, hasNewOrder)}
      onReset={resetRoles}
    />
  );
};

export const rolesChanges = { useHasChanges, Bar };
