import {
  buildApplicationCommands,
  buildApplicationCommandSection,
  type APIApplicationCommand,
  type APIApplicationCommandApplication,
} from 'discord-mana';
import { client } from '@/shared/lib/client';

/** A command that's loaded for a channel, with its app. `key` also has the names of the subcommands. */
export const findCommand = (channelId: string, key: string) => {
  const [id] = key.split('\0');
  const { commands, applications } = client.commands.getKnown(channelId);
  const known = commands.find((command) => command.id === id);

  const command = buildApplicationCommands(known ? [known as unknown as APIApplicationCommand] : []).find(
    (candidate) => candidate.id === key,
  );

  const application = applications.find((candidate) => candidate.id === command?.applicationId);

  return (
    command && {
      command,
      section: application ? buildApplicationCommandSection(application as APIApplicationCommandApplication) : null,
    }
  );
};
