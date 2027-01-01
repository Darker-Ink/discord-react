import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { useOverview } from './hooks/useOverview';
import { overviewDraft } from './lib/overviewValues';
import { saveOverview } from './lib/saveOverview';

/** Errors are only under their fields. */
const Bar = () => {
  const { channel } = useOverview();
  const { changes, isSaving } = overviewDraft.useState();

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      onSave={() => void overviewDraft.save(() => saveOverview(channel, changes))}
      onReset={overviewDraft.reset}
    />
  );
};

export const overviewChanges = { useHasChanges: () => useOverview().hasChanges, Bar };
