import type { Channel } from '@discord-react/core';
import { useMemo } from 'react';
import { useStore } from 'zustand';
import { forumFilterStore, getDefaultOptions } from '@/features/forums/lib/forumFilters';

/** How the forum sorts, filters and shows its posts. */
export const useForumOptions = (forum: Channel) => {
  const picked = useStore(forumFilterStore, (forums) => forums[forum.id]);

  return useMemo(() => ({ ...getDefaultOptions(forum), ...picked }), [forum, picked]);
};
