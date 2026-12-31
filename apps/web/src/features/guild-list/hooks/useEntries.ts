import { useMemo } from 'react';
import { createEntries, type ListEntry } from '@/features/guild-list/lib/entries';
import { selectGuildIds } from '@/features/guild-list/lib/selectGuildIds';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** The servers and folders in the user's order. */
export const useEntries = (): ListEntry[] => {
  const saved = useClientStore('userSettings', ({ settings }) => settings?.guildFolders);
  const guildIds = useClientStore('guilds', selectGuildIds);

  return useMemo(() => createEntries(saved, guildIds), [saved, guildIds]);
};
