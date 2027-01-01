import { intl, t } from '@discord/i18n';
import { guildModals } from '@/features/guilds';
import { errorMessage } from '@/features/modals';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useAccess } from './hooks/useAccess';
import { useDiscoveryStatus } from './hooks/useDiscoveryStatus';
import { accessDraft, getAccessChanges } from './lib/accessValues';
import { countWaiting } from './lib/countWaiting';
import { getMissing, saveAccess, type WaitingAnswer } from './lib/saveAccess';

const useHasChanges = () => {
  const { saved, values } = useAccess();

  return Object.values(getAccessChanges(saved, values)).some(Boolean);
};

const Bar = () => {
  const { saved, values } = useAccess();
  const { isSaving, error } = accessDraft.useState();
  const status = useDiscoveryStatus();
  const isDiscoverable = values.joinType === 'discoverable';

  const save = (answer?: WaitingAnswer) => accessDraft.save(() => saveAccess(saved, values, answer));

  if (isDiscoverable && status === 'notReady') {
    return (
      <UnsavedChangesBar
        message={intl.string(t.JOIN_RULES_NOTICE_DISCOVERY_REQUIREMENTS_NOT_MET)}
        onReset={accessDraft.reset}
      />
    );
  }

  const isListing = isDiscoverable && status === 'ready';
  const { description, categoryId, tags } = values.discovery;
  const isFilledIn = description !== null && categoryId !== 0 && tags.length > 0;

  const listOrSave = (answer?: WaitingAnswer) => {
    if (isListing) {
      guildModals.discoveryRules.open({ onConfirm: () => void save(answer) });
    } else {
      void save(answer);
    }
  };

  const handleSave = async () => {
    const isAsked = values.joinType !== 'apply' && !getMissing(values);
    const count = isAsked ? await countWaiting(saved.guild) : 0;

    if (count > 0) {
      guildModals.pendingApplications.open({ count, onAnswerAll: listOrSave });
    } else {
      listOrSave();
    }
  };

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      isSaveDisabled={isDiscoverable && (!status || (isListing && !isFilledIn))}
      message={isListing ? intl.string(t.JOIN_RULES_NOTICE_DISCOVERY_FILL_IN) : undefined}
      saveLabel={isListing ? intl.string(t.JOIN_RULES_NOTICE_DISCOVERY_LIST) : undefined}
      errorMessage={error === undefined ? undefined : errorMessage(error)}
      onSave={() => void handleSave()}
      onReset={accessDraft.reset}
    />
  );
};

export const accessChanges = { useHasChanges, Bar };
