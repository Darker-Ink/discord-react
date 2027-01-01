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

const NONE: UsableCommands = { commands: [], applications: [], isLoading: false };

/** The commands of apps that the user can use in a channel. Something else has to load them. */
export const useUsableCommands = (
  channel: Channel | undefined,
  type: ApplicationCommandType = ApplicationCommandType.CHAT,
  isNeeded = true,
): UsableCommands => {
  const commands = useClientStore('commands', (state) => state.commands);
  const settings = useClientStore('userSettings', (state) => state.settings);
  const permissions = usePermissions(channel?.id);

  return useMemo(
    () => (isNeeded && channel ? client.commands.getUsable(channel.id, type as number) : NONE),

    // The stores are what the answer is made from.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [isNeeded, channel, type, commands, settings, permissions],
  );
};
