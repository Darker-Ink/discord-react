import { ApplicationCommandType, InteractionType } from 'discord-api-types/v10';
import { createPendingMessage } from '@core/actions/messages/toMessageBody';
import { getSubcommandPath } from '@core/commands';
import { MessageType } from '@core/constants';
import type { CommandApplication, Message, OutgoingCommand, User } from '@core/types';

const toBot = ({ id, name, icon, bot }: CommandApplication): User => {
  return bot ?? { id, username: name, discriminator: '0000', avatar: icon, global_name: null, bot: true };
};

/** What's shown until the app answers: a message of the app, that says which command the user used. */
export const createPendingCommand = (
  channelId: string,
  user: User,
  application: CommandApplication,
  { command, values, files = [] }: OutgoingCommand,
): Message => {
  const isChatInput = command.type === ApplicationCommandType.ChatInput;

  const message = createPendingMessage(channelId, undefined, toBot(application), {
    content: '',
    files: files.length > 0 ? files : undefined,
  });

  return {
    ...message,
    type: isChatInput ? MessageType.ChatInputCommand : MessageType.ContextMenuCommand,
    application_id: application.id,
    interaction: {
      id: message.id,
      type: InteractionType.ApplicationCommand,
      name: [command.name, ...getSubcommandPath(values)].join(' '),
      user: user as never,
    },
    usedCommand: {
      id: command.id,
      name: command.name,
      type: command.type,
      version: command.version,
      application_command: command,
      options: values,
    },
  };
};
