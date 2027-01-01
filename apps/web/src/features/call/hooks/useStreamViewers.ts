import { useClientStore } from '@/shared/hooks/useClientStore';

/** Who watches someone's screen. */
export const useStreamViewers = (streamKey: string) => {
  const viewerIds = useClientStore('streams', ({ streams }) => streams[streamKey]?.viewerIds) ?? [];
  const users = useClientStore('users', (state) => state.users);

  return viewerIds.flatMap((id) => users[id] ?? []);
};
