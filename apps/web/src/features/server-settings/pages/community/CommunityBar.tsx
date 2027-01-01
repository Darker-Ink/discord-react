import { APIError, getErrorMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { saveGuild } from '@/features/server-settings/lib/saveGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { communityDraft, toCommunityChanges } from './lib/communityValues';

const getSaveError = (error: unknown) => {
  const isRulesChannel = error instanceof APIError && Object.keys(error.fields)[0] === 'rules_channel_id';

  return isRulesChannel ? intl.string(t.GUILD_RULES_INVALID_CHANNEL) : getErrorMessage(error);
};

const Bar = () => {
  const guild = useOpenGuild();
  const { changes, isSaving, error } = communityDraft.useState();

  const save = () => {
    return communityDraft.save(() => saveGuild(guild.id, toCommunityChanges({ ...guild, ...changes })));
  };

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      errorMessage={getSaveError(error)}
      onSave={() => void save()}
      onReset={communityDraft.reset}
    />
  );
};

export const communityChanges = {
  useHasChanges: () => communityDraft.useHasChanges(useOpenGuild()),
  Bar,
};
