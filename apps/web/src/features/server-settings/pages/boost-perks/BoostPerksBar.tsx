import { getErrorMessage } from '@discord/core';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { saveGuild } from '@/features/server-settings/lib/saveGuild';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { boostPerksDraft, toBoostPerksChanges, vanityUrlDraft } from './lib/boostPerksValues';
import { getVanityUrlError } from './lib/vanityUrlError';
import { saveVanityUrl, useVanityUrl } from './lib/vanityUrlStore';

const useHasChanges = () => {
  const guild = useOpenGuild();
  const hasGuildChanges = boostPerksDraft.useHasChanges(guild);
  const hasNewLink = vanityUrlDraft.useHasChanges(useVanityUrl(guild.id));

  return hasGuildChanges || hasNewLink;
};

const Bar = () => {
  const guild = useOpenGuild();
  const values = boostPerksDraft.useValues(guild);
  const perks = boostPerksDraft.useState();
  const link = vanityUrlDraft.useState();
  const hasGuildChanges = boostPerksDraft.useHasChanges(guild);
  const hasNewLink = vanityUrlDraft.useHasChanges(useVanityUrl(guild.id));

  const save = async () => {
    if (hasNewLink) {
      const isSaved = await vanityUrlDraft.save(() => saveVanityUrl(guild.id, link.changes.code ?? ''));

      if (!isSaved) {
        return;
      }
    }

    if (hasGuildChanges) {
      await boostPerksDraft.save(() => saveGuild(guild.id, toBoostPerksChanges(values)));
    }
  };

  const reset = () => {
    boostPerksDraft.reset();
    vanityUrlDraft.reset();
  };

  return (
    <UnsavedChangesBar
      isSaving={perks.isSaving || link.isSaving}
      errorMessage={getVanityUrlError(link.error) ?? getErrorMessage(perks.error)}
      onSave={() => void save()}
      onReset={reset}
    />
  );
};

export const boostPerksChanges = { useHasChanges, Bar };
