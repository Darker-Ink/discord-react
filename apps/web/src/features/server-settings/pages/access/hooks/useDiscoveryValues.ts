import { accessDraft, type DiscoveryValues } from '@/features/server-settings/pages/access/lib/accessValues';
import { useAccess } from './useAccess';

/** How the open server shows in Server Discovery, and a way to change that. */
export const useDiscoveryValues = () => {
  const {
    guild,
    values: { discovery },
  } = useAccess();

  const change = (changes: Partial<DiscoveryValues>) => {
    accessDraft.change({ discovery: { ...discovery, ...changes } });
  };

  return { guild, discovery, change };
};
