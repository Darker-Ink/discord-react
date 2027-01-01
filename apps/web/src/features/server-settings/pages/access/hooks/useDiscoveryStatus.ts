import { useStore } from 'zustand';
import { useOpenGuild } from '@/features/server-settings/hooks/useOpenGuild';
import { discoveryStore, getDiscoveryStatus } from '@/features/server-settings/pages/access/lib/discovery';

/** Whether the open server is in Server Discovery or could be. Undefined while that isn't known. */
export const useDiscoveryStatus = () => {
  const guild = useOpenGuild();
  const requirements = useStore(discoveryStore, (state) => state.requirements[guild.id]);

  return getDiscoveryStatus(guild, requirements);
};
