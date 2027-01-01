import type { Channel, Command, CommandValue } from '@discord/core';
import type { ApplicationCommand } from 'discord-mana';
import { askToAddApp } from '@/features/apps';
import { client } from '@/shared/lib/client';

interface SendOptions {
  values?: CommandValue[];
  files?: File[];

  /** The message or user that it's about. */
  targetId?: string;
}

/**
 * Uses a command of an app. When the user doesn't have the app yet, they're asked to add it first. False when they don't
 * want to, or when the command is gone. How it went shows in the chat.
 */
export const sendCommand = async (
  { id }: Channel,
  { applicationId, rootCommand, type }: ApplicationCommand,
  { values, files, targetId }: SendOptions = {},
) => {
  const command = rootCommand as unknown as Command | undefined;
  const { applications } = client.commands.getUsable(id, type as number, applicationId);
  const application = applications.find((app) => app.id === applicationId);

  if (!application || !command || (client.commands.isMissing(id, command) && !(await askToAddApp(applicationId)))) {
    return false;
  }

  void client.commands.execute(id, application, {
    command,
    values,
    targetId,
    files: files?.map((file) => ({ file })),
  });

  return true;
};
