import { getCommandUseKey, getMessageLimit, rankUses, type Channel, type Command } from '@discord/core';
import type {
  APIApplicationCommand,
  APIApplicationCommandApplication,
  ApplicationCommand,
  ChannelTextAreaProps,
} from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { createBuiltInCommand } from '@/features/commands/lib/createBuiltInCommand';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { usePermissions } from '@/shared/hooks/usePermissions';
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
  const commands = useClientStore('commands', (state) => state.commands);
  const settings = useClientStore('userSettings', (state) => state.settings);
  const frecency = useClientStore('userSettings', (state) => state.frecency);
  const permissions = usePermissions(id);
  const messageLimit = getMessageLimit(useCurrentUser());

  // It only asks when they aren't there yet or changed, and not right after it failed.
  useEffect(() => {
    if (isOpen) {
      void client.commands.loadForChannel(id);
      client.settings.loadFrecency();
    }
  }, [id, isOpen, text]);

  const getCommandUseScore = useMemo(() => {
    const scores = new Map(rankUses(frecency, 'command').map(({ key, score }) => [key, score]));

    return ({ id: commandId, guildId }: ApplicationCommand) => {
      return scores.get(getCommandUseKey({ id: commandId, guild_id: guildId } as Command)) ?? 0;
    };
  }, [frecency]);

  return useMemo(() => {
    if (!isOpen) {
      return NONE;
    }

    const usable = client.commands.getUsable(id);

    return {
      applicationCommands: usable.commands as unknown as APIApplicationCommand[],
      applications: usable.applications as APIApplicationCommandApplication[],
      applicationCommandsLoading: usable.isLoading,
      builtInCommands: client.commands.getBuiltIns(id).map((name) => createBuiltInCommand(name, messageLimit)),
      getCommandUseScore,
    };

    // The stores are what the answers are made from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, id, channel, commands, settings, permissions, messageLimit, getCommandUseScore]);
};
