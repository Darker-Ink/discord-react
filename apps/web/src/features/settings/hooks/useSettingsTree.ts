import { useMemo } from 'react';
import { filterTree } from '@/features/settings/lib/nodes/directory';
import type { RootNode } from '@/features/settings/lib/nodes/types';
import { useShownKeys } from './useShownKeys';

/** The settings that fit the search, and a directory of all that can be opened without one. */
export const useSettingsTree = (root: RootNode, query: string) => {
  const foundKeys = useShownKeys(root, query);
  const shownKeys = useShownKeys(root, '');

  return useMemo(() => {
    const found = filterTree(root, foundKeys);

    return { root: found.root, foundDirectory: found.directory, directory: filterTree(root, shownKeys).directory };
  }, [root, foundKeys, shownKeys]);
};
