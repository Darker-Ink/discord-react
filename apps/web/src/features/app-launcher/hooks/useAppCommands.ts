import { useEffect, useMemo } from 'react';
import { isBuiltIn } from '@/features/app-launcher/lib/builtInApp';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import type { FoundCommand, LauncherApp } from '@/features/app-launcher/lib/types';
import { client } from '@/shared/lib/client';
import { useLauncherCommands } from './useLauncherCommands';

/** How many use the command, as a place from 1. Discord doesn't know it for every command. */
const getRank = ({ command }: FoundCommand) => {
  const { global_popularity_rank: rank } = (command.rootCommand ?? {}) as { global_popularity_rank?: number | null };

  return rank ?? Infinity;
};

/** What an app can do in the channel. `byPopularity` is only there when Discord knows it. */
export const useAppCommands = (app: LauncherApp) => {
  const { channel } = useLauncher();
  const { id } = app;
  const { installed, own } = client.commands.getApplications(channel.id);
  const isMissing = !isBuiltIn(app) && ![...installed, ...own].some((other) => other.id === id);
  const { commands, isLoading } = useLauncherCommands(channel, id);

  // For apps that the user could add.
  useEffect(() => {
    if (isMissing) {
      void client.commands.load({ type: 'application', id });
    }
  }, [id, isMissing]);

  return useMemo(() => {
    const byName = commands
      .filter((found) => found.app.id === id)
      .sort((a, b) => a.command.displayName.localeCompare(b.command.displayName));

    const hasRanks = byName.length > 1 && byName.some((found) => getRank(found) !== Infinity);

    return {
      isLoading,
      byName,
      byPopularity: hasRanks ? byName.toSorted((a, b) => getRank(a) - getRank(b) || 0) : null,
    };
  }, [commands, id, isLoading]);
};
