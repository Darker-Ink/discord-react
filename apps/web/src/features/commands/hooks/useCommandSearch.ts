import type { Channel } from '@discord/core';
import {
  buildApplicationCommands,
  buildApplicationCommandSection,
  CommandScoreMethod,
  getFrequentCommands,
  queryApplicationCommands,
  type APIApplicationCommand,
  type APIApplicationCommandApplication,
  type ApplicationCommandType,
} from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { client } from '@/shared/lib/client';
import { useCommandUseScore } from './useCommandUseScore';
import { useUsableCommands } from './useUsableCommands';

/** Loads the commands of apps for something in a channel, and sorts them by app. */
export const useCommandSearch = (channel: Channel | undefined, type: ApplicationCommandType, query: string) => {
  const channelId = channel?.id;
  const { commands, applications, isLoading } = useUsableCommands(channel, { type });
  const getUseScore = useCommandUseScore();

  useEffect(() => {
    if (channelId) {
      void client.commands.loadForChannel(channelId);
      client.settings.loadFrecency();
    }
  }, [channelId]);

  return useMemo(() => {
    const found = queryApplicationCommands({
      commands: buildApplicationCommands(commands as unknown as APIApplicationCommand[]),
      sections: (applications as APIApplicationCommandApplication[]).map(buildApplicationCommandSection),
      text: query || undefined,
      scoreMethod: query ? CommandScoreMethod.COMMAND_OR_APPLICATION : undefined,
      getUseScore,
    });

    return {
      isLoading,
      commands: found.commands,
      sections: found.sectionedCommands,
      frequent: query ? [] : (getFrequentCommands(found.commands, getUseScore)?.data ?? []),
    };
  }, [commands, applications, isLoading, query, getUseScore]);
};
