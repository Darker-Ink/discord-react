import { rankUses, type UseKind } from '@discord-react/core';
import { useEffect, useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useClientStore } from './useClientStore';

/** What the user picks the most, on all their devices. The keys are explained at `UseKind`. */
export const useFrequentKeys = (kind: UseKind) => {
  const frecency = useClientStore('userSettings', (state) => state.frecency);

  useEffect(() => client.settings.loadFrecency(), []);

  return useMemo(() => rankUses(frecency, kind).map(({ key }) => key), [frecency, kind]);
};
