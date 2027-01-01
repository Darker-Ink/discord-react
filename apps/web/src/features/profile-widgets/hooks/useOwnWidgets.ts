import { findProfile, readWidgets } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';

/** The widgets on the user's profile, with what they changed and haven't saved yet. */
export const useOwnWidgets = () => {
  const userId = useCurrentUser()?.id ?? '';
  const answer = useClientStore('profiles', (state) => findProfile(state, userId)?.widgets);
  const draft = useClientStore('profileWidgets', (state) => state.draft);
  const saved = useMemo(() => readWidgets(answer), [answer]);

  return { saved, widgets: draft ?? saved };
};
