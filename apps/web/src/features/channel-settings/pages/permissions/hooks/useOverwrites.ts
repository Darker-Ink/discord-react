import { keyById } from '@discord/core';
import type { APIOverwrite } from 'discord-api-types/v10';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { useOpenChannel } from '@/features/channel-settings/hooks/useOpenChannel';
import {
  getOverwrites,
  overwritesDraft,
  selectedOverwriteStore,
  type Overwrites,
} from '@/features/channel-settings/pages/permissions/lib/overwritesDraft';

/** Who can do more or less in this channel than in the server, with what isn't saved yet. */
export const useOverwrites = () => {
  const { channel, guild } = useOpenChannel();
  const saved = useMemo(() => getOverwrites(channel), [channel]);
  const { changes } = overwritesDraft.useState();
  const selectedId = useStore(selectedOverwriteStore, ({ id }) => id) ?? guild.id;

  const overwrites = useMemo((): Overwrites => {
    // One that someone removed in the meantime is gone, also when it was changed here.
    const edited = Object.values(changes).filter((overwrite) => overwrite !== undefined && overwrite.id in saved);

    return { ...saved, ...keyById(edited as APIOverwrite[]) };
  }, [saved, changes]);

  return {
    overwrites,
    hasChanges: overwritesDraft.useHasChanges(saved),
    selected: overwrites[selectedId] ?? overwrites[guild.id],
  };
};
