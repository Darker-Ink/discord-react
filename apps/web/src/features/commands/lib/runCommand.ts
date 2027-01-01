import type { BuiltInName, BuiltInValues, Channel, CommandValue, OutgoingMessage } from '@discord/core';
import { ApplicationCommandInputType, type SubmitCommand } from 'discord-mana';
import { client } from '@/shared/lib/client';
import { getOptionUploadsId } from './uploadOptionFile';
import { runBuiltIn } from './runBuiltIn';
import { sendCommand } from './sendCommand';

/** Uses a command that's filled in. Gives the message to send for the ones that only make one. */
export const runCommand = (channel: Channel, submitted: SubmitCommand): OutgoingMessage | undefined => {
  const { command, options, attachments } = submitted;
  const { id, inputType } = command;

  if (inputType === ApplicationCommandInputType.BUILT_IN) {
    const values: BuiltInValues = Object.fromEntries(options.map(({ name, value }) => [name, value]));

    client.settings.recordUse('command', id);

    return runBuiltIn(channel, command.untranslatedName as BuiltInName, values);
  }

  client.uploads.take(getOptionUploadsId(channel.id));

  void sendCommand(channel, command, {
    values: options as unknown as CommandValue[],
    files: attachments.map(({ file, uploadId }) => ({ file, uploadId })),
  });

  return undefined;
};
