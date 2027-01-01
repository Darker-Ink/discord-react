import { getMessageLimit, type Channel } from '@discord/core';
import type { APIApplicationCommand, APIApplicationCommandApplication, ChannelTextAreaProps } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useCommandUseScore } from '@/features/commands/hooks/useCommandUseScore';
import { useUsableCommands } from '@/features/commands/hooks/useUsableCommands';
import { createBuiltInCommand } from '@/features/commands/lib/createBuiltInCommand';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

type CommandProps = Pick<
  ChannelTextAreaProps,
  'applicationCommands' | 'applications' | 'applicationCommandsLoading' | 'builtInCommands' | 'getCommandUseScore'
>;

const NONE: CommandProps = {};

/** The commands that can be used in a channel, for its input. They're only loaded when a text starts like one. */
export const useCommands = (channel: Channel, text: string): CommandProps => {
  const { id } = channel;
  const isOpen = text.startsWith('/');
  const usable = useUsableCommands(channel, { isNeeded: isOpen });
  const messageLimit = getMessageLimit(useCurrentUser());

  // It only asks when they aren't there yet or changed, and not right after it failed.
  useEffect(() => {
    if (isOpen) {
      void client.commands.loadForChannel(id);
      client.settings.loadFrecency();
    }
  }, [id, isOpen, text]);

  const getCommandUseScore = useCommandUseScore();

  return useMemo(() => {
    if (!isOpen) {
      return NONE;
    }

    return {
      applicationCommands: usable.commands as unknown as APIApplicationCommand[],
      applications: usable.applications as APIApplicationCommandApplication[],
      applicationCommandsLoading: usable.isLoading,
      builtInCommands: client.commands.getBuiltIns(id).map((name) => createBuiltInCommand(name, messageLimit)),
      getCommandUseScore,
    };
  }, [isOpen, id, usable, messageLimit, getCommandUseScore]);
};
