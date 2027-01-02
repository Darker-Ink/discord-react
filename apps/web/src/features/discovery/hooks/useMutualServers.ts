import { client } from '@/shared/lib/client';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useDirectory } from './useDirectory';

const NONE: Record<string, string[]> = {};

/** The user's servers that an app is in. */
export const useMutualServers = (applicationId: string) => {
  const servers = useDirectory('of-my-servers', client.applications.getOfMyGuilds).value ?? NONE;

  return useClientStore('guilds', ({ guilds }) =>
    Object.keys(servers).flatMap((id) => (servers[id].includes(applicationId) && guilds[id] ? [guilds[id]] : [])),
  );
};
