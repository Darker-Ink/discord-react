import type { BuiltInName, BuiltInValues, Channel, Command, CommandValue, OutgoingMessage } from '@discord/core';
import { ApplicationCommandInputType, type SubmitCommand } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { runBuiltIn } from './runBuiltIn';

/** Uses a command that's filled in. Gives the message to send for the ones that only make one. */
export const runCommand = (channel: Channel, submitted: SubmitCommand): OutgoingMessage | undefined => {
  const { command, options, attachments } = submitted;
  const { id, rootCommand, applicationId, inputType } = command;

  if (inputType === ApplicationCommandInputType.BUILT_IN) {
    const values: BuiltInValues = Object.fromEntries(options.map(({ name, value }) => [name, value]));

    client.settings.recordUse('command', id);

    return runBuiltIn(channel, command.untranslatedName as BuiltInName, values);
  }

  const application = client.commands.getUsable(channel.id).applications.find((app) => app.id === applicationId);

  if (application && rootCommand) {
    void client.commands.execute(channel.id, application, {
      command: rootCommand as unknown as Command,
      values: options as unknown as CommandValue[],
      files: attachments.map(({ file }) => ({ file })),
    });
  }

  return undefined;
};
