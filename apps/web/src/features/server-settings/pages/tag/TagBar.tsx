import { APIError, getErrorMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useMemo } from 'react';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';
import { tagDraft, toTagValues } from './lib/tagValues';

const useSavedValues = () => {
  const { id } = useOpenGuild();
  const profile = useClientStore('guildProfiles', ({ profiles }) => profiles[id]?.value);

  return useMemo(() => profile && toTagValues(profile), [profile]);
};

const useHasChanges = () => tagDraft.useHasChanges(useSavedValues());

const getText = (error: unknown) => {
  return error instanceof APIError && error.status === 429
    ? intl.string(t.GUILD_SETTINGS_TAGS_RATE_LIMITED_ERROR)
    : getErrorMessage(error);
};

const Bar = () => {
  const { id } = useOpenGuild();
  const { changes, isSaving, error } = tagDraft.useState();
  const saved = useSavedValues();

  const save = () => void tagDraft.save(() => client.guilds.updateProfile(id, { ...saved, ...changes }));

  return <UnsavedChangesBar isSaving={isSaving} errorMessage={getText(error)} onSave={save} onReset={tagDraft.reset} />;
};

export const tagChanges = { useHasChanges, Bar };
