import type { Channel, Command, CommandValue } from '@discord/core';
import type { APIApplicationCommandOptionChoice, EditorResolvers } from 'discord-mana';
import { getAvatarURL } from '@/shared/lib/avatars';
import { getAppIconURL } from '@/shared/lib/cdn';
import { client } from '@/shared/lib/client';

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

  getApplicationCommandIconURL: (application, size) => {
    return application.bot
      ? getAvatarURL(application.bot as Parameters<typeof getAvatarURL>[0], guildId, { size })
      : getAppIconURL(application, size);
  },
});
