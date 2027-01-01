import { MaxLength, ME } from '@discord/core';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useEditedServer } from '@/features/settings/pages/profiles/hooks/useEditedServer';
import { useProfileState } from '@/features/settings/pages/profiles/hooks/useProfileState';
import { discardProfileChanges } from '@/features/settings/pages/profiles/lib/profileStore';
import { getBarError, saveProfile } from '@/features/settings/pages/profiles/lib/saveProfile';

export const ProfileBar = () => {
  const serverId = useEditedServer()?.id ?? null;
  const guildId = useProfileState(({ tab }) => tab === 'servers') ? serverId : null;
  const place = guildId ?? ME;
  const bioLength = useProfileState(({ drafts }) => drafts[place]?.bio?.length ?? 0);
  const errors = useProfileState((state) => state.errors[place]);
  const isSaving = useProfileState((state) => state.isSaving);

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      isSaveDisabled={bioLength > MaxLength.AboutMe}
      errorMessage={getBarError(errors ?? {}, guildId)}
      onSave={() => void saveProfile(guildId)}
      onReset={discardProfileChanges}
    />
  );
};
