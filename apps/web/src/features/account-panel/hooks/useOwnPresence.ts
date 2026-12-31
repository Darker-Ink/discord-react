import { getOwnPresence } from '@discord-react/core';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';

export const useOwnPresence = () => {
  const settings = useClientStore('userSettings', (state) => state.settings);

  return useMemo(() => getOwnPresence(settings), [settings]);
};
