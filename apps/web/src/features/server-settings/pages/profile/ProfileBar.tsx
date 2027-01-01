import { getErrorMessage } from '@discord/core';
import { useMemo } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { profileDraft, toProfileChanges, toProfileValues } from './lib/profileValues';

const useSavedValues = () => {
  const { id } = useOpenGuild();
  const profile = useClientStore('guildProfiles', ({ profiles }) => profiles[id]?.value);

  return useMemo(() => profile && toProfileValues(profile), [profile]);
};

const useHasChanges = () => profileDraft.useHasChanges(useSavedValues());

const Bar = () => {
  const { id } = useOpenGuild();
  const { changes, isSaving, error } = profileDraft.useState();
  const saved = useSavedValues();

  const save = () => {
    if (saved) {
      void profileDraft.save(() => client.guilds.updateProfile(id, toProfileChanges({ ...saved, ...changes })));
    }
  };

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      errorMessage={getErrorMessage(error)}
      onSave={save}
      onReset={profileDraft.reset}
    />
  );
};

export const profileChanges = { useHasChanges, Bar };
