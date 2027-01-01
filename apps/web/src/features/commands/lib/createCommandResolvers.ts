import type { Channel, Command, CommandValue } from '@discord/core';
import type { APIApplicationCommandOptionChoice, EditorResolvers } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getCommandIconURL } from './getCommandIconURL';

type CommandResolvers = Pick<EditorResolvers, 'getApplicationCommandAutocomplete' | 'getApplicationCommandIconURL'>;

/** What an input asks for while a command is picked and filled in. */
export const createCommandResolvers = ({ id, guild_id: guildId }: Channel): CommandResolvers => ({
  getApplicationCommandAutocomplete: async ({ command, options }) => {
    const choices = await client.commands.autocomplete(id, {
      command: command as unknown as Command,
      values: options as unknown as CommandValue[],
    });

    return choices as APIApplicationCommandOptionChoice[];
  },

  getApplicationCommandIconURL: (application, size) => getCommandIconURL(application, guildId, size),
});
