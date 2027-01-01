import { rankUses } from '@discord/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

/** When and how much the user used each app. */
export const useAppUses = () => {
  const frecency = useClientStore('userSettings', (state) => state.frecency);

  return useMemo(() => rankUses(frecency, 'application'), [frecency]);
};
