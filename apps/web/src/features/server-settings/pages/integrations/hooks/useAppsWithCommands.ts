import { getCommandSourceKey } from '@discord/core';
import { useEffect } from 'react';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { client } from '@/shared/lib/client';

/** The ids of the apps in a server that have commands the user knows of. */
export const useAppsWithCommands = (guildId: string) => {
  useEffect(() => void client.commands.load({ type: 'guild', id: guildId }), [guildId]);

  return useClientStore('commands', ({ commands }) => {
    const index = commands[getCommandSourceKey({ type: 'guild', id: guildId })]?.index;

    return [...new Set(index?.commands.map((command) => command.application_id))];
  });
};
