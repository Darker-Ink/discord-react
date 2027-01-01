import type { Channel } from '@discord/core';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import { UnsavedChangesBar } from '@/shared/components/UnsavedChanges';
import { client } from '@/shared/lib/client';
import { untilChange } from '@/shared/lib/untilChange';
import { useOverwrites } from './hooks/useOverwrites';
import { overwritesDraft, resetPermissions, type Overwrites } from './lib/overwritesDraft';

/** One after the other, from the last one. When one fails, the others are still saved. */
const saveOverwrites = (channel: Channel, changes: Partial<Overwrites>) => {
  return untilChange(
    client.stores.channels,
    ({ channels }) => channels[channel.id],
    async () => {
      for (const overwrite of Object.values(changes).toReversed()) {
        if (overwrite) {
          await client.channels.setOverwrite(channel.id, overwrite).catch(() => undefined);
        }
      }
    },
  );
};

const Bar = () => {
  const { channel } = useOpenChannel();
  const { changes, isSaving } = overwritesDraft.useState();

  return (
    <UnsavedChangesBar
      isSaving={isSaving}
      onSave={() => void overwritesDraft.save(() => saveOverwrites(channel, changes))}
      onReset={resetPermissions}
    />
  );
};

export const permissionsChanges = { useHasChanges: () => useOverwrites().hasChanges, Bar };
