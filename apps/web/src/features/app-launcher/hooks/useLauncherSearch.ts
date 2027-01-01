import { useMemo } from 'react';
import { getBuiltInApp } from '@/features/app-launcher/lib/builtInApp';
import { useLauncher } from '@/features/app-launcher/lib/launcherContext';
import { searchApps, searchCommands } from '@/features/app-launcher/lib/searchLauncher';
import { useCommandUseScore } from '@/features/commands';
import { useAppUses } from './useAppUses';
import { useDirectorySearch } from './useDirectorySearch';
import { useLauncherCommands } from './useLauncherCommands';

/** Looks through the commands and apps here, then through every app that the user could add. */
export const useLauncherSearch = (text: string, isNearEnd: boolean) => {
  const { channel } = useLauncher();
  const query = text.startsWith('/') ? text.slice(1) : text;
  const { commands, applications, isLoading } = useLauncherCommands(channel);
  const directory = useDirectorySearch(query, channel.guild_id, isNearEnd);
  const getCommandScore = useCommandUseScore();
  const uses = useAppUses();

  const foundCommands = useMemo(() => {
    return searchCommands(commands, query, ({ command }) => getCommandScore(command));
  }, [commands, query, getCommandScore]);

  const foundApps = useMemo(() => {
    const scores = new Map(uses.map(({ key, score }) => [key, score]));

    return searchApps([...applications, getBuiltInApp()], query, ({ id }) => scores.get(id) ?? 0);
  }, [applications, query, uses]);

  const apps = useMemo(() => {
    const shownIds = new Set(foundApps.map(({ id }) => id));

    return [...foundApps, ...directory.apps.filter(({ id }) => !shownIds.has(id))];
  }, [foundApps, directory.apps]);

  return { commands: foundCommands, apps, isLoading, isLoadingApps: directory.isLoading };
};
