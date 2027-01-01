import { getMessageLimit, type Channel } from '@discord/core';
import {
  ApplicationCommandInputType,
  type APIApplicationCommand,
  type APIApplicationCommandApplication,
  type ApplicationCommand,
  type ChannelTextAreaProps,
} from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useCommandUseScore } from '@/features/commands/hooks/useCommandUseScore';
import { useUsableCommands } from '@/features/commands/hooks/useUsableCommands';
import { createBuiltInCommand } from '@/features/commands/lib/createBuiltInCommand';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';

type CommandProps = Pick<
  ChannelTextAreaProps,
  | 'applicationCommands'
  | 'applications'
  | 'applicationCommandsLoading'
  | 'builtInCommands'
  | 'getCommandUseScore'
  | 'canOnlyUseTextCommands'
>;

/** Apps and what the server is managed with can't answer a message. */
const isForReplies = ({ inputType }: ApplicationCommand) => inputType !== ApplicationCommandInputType.BUILT_IN;

const NONE: CommandProps = {};
const REPLYING: CommandProps = { canOnlyUseTextCommands: true };

interface CommandOptions {
  /** What's in the input. */
  text: string;

  /** Apps can't answer a message, so then there are only the commands that change the text. */
  isReplying: boolean;
}

/** The commands that can be used in a channel, for its input. They're only loaded when a text starts like one. */
export const useCommands = (channel: Channel, { text, isReplying }: CommandOptions): CommandProps => {
  const { id } = channel;
  const isOpen = text.startsWith('/');
  const needsApps = isOpen && !isReplying;
  const usable = useUsableCommands(channel, { isNeeded: needsApps });
  const messageLimit = getMessageLimit(useCurrentUser());

  // It only asks when they aren't there yet or changed, and not right after it failed.
  useEffect(() => {
    if (needsApps) {
      void client.commands.loadForChannel(id);
    }

    if (isOpen) {
      client.settings.loadFrecency();
    }
  }, [id, isOpen, needsApps, text]);

  const getCommandUseScore = useCommandUseScore();

  return useMemo(() => {
    if (!isOpen) {
      return isReplying ? REPLYING : NONE;
    }

    const builtIns = client.commands.getBuiltIns(id).map((name) => createBuiltInCommand(name, messageLimit));

    return {
      canOnlyUseTextCommands: isReplying,
      applicationCommands: isReplying ? [] : (usable.commands as unknown as APIApplicationCommand[]),
      applications: isReplying ? [] : (usable.applications as APIApplicationCommandApplication[]),
      applicationCommandsLoading: !isReplying && usable.isLoading,
      builtInCommands: isReplying ? builtIns.filter(isForReplies) : builtIns,
      getCommandUseScore,
    };
  }, [isOpen, isReplying, id, usable, messageLimit, getCommandUseScore]);
};
