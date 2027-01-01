import { useEffect, useMemo } from 'react';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import { orderByUse } from '@/features/app-launcher/lib/orderByUse';
import { loadAuthorizations, useAuthorizations } from '@/features/settings';
import { client } from '@/shared/lib/client';
import { useAppUses } from './useAppUses';
import { useLauncherCommands } from './useLauncherCommands';

/** The apps with commands for the channel: the ones of the user and of the server, and only the ones of the server. */
export const useHomeApps = () => {
  const { channel } = useLauncher();
  const { applications, isLoading } = useLauncherCommands(channel);
  const { authorizations, isLoaded } = useAuthorizations();
  const uses = useAppUses();

  useEffect(() => {
    if (!isLoaded) {
      void loadAuthorizations();
    }
    // Once for every time it opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return useMemo(() => {
    const usableIds = new Set(applications.map(({ id }) => id));
    const { installed } = client.commands.getApplications(channel.id);
    const byName = applications.toSorted((a, b) => a.name.localeCompare(b.name));

    return {
      recent: orderByUse(byName, uses, authorizations),

      server: channel.guild_id
        ? orderByUse(
            installed.filter(({ id }) => usableIds.has(id)),
            uses,
          )
        : [],

      isLoading,
    };
  }, [applications, channel, uses, authorizations, isLoading]);
};
