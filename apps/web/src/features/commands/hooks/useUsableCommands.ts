import type { Channel, Command, CommandApplication } from '@discord/core';
import { ApplicationCommandType } from 'discord-mana';
import { useMemo } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { usePermissions } from '@/shared/hooks/usePermissions';
import { client } from '@/shared/lib/client';

interface UsableCommands {
  commands: Command[];
  applications: CommandApplication[];
  isLoading: boolean;
}

interface UsableCommandsOptions {
  type?: ApplicationCommandType;

  /** Also gives the commands of this app when the user doesn't have it. */
  applicationId?: string;

  isNeeded?: boolean;
}

const NONE: UsableCommands = { commands: [], applications: [], isLoading: false };

/** The commands of apps that the user can use in a channel. Something else has to load them. */
export const useUsableCommands = (
  channel: Channel | undefined,
  { type = ApplicationCommandType.CHAT, applicationId, isNeeded = true }: UsableCommandsOptions = {},
): UsableCommands => {
  const commands = useClientStore('commands', (state) => state.commands);
  const settings = useClientStore('userSettings', (state) => state.settings);
  const permissions = usePermissions(channel?.id);

  return useMemo(
    () => (isNeeded && channel ? client.commands.getUsable(channel.id, type as number, applicationId) : NONE),

    // The stores are what the answer is made from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isNeeded, channel, type, applicationId, commands, settings, permissions],
  );
};
