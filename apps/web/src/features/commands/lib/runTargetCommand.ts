import type { Channel, Command } from '@discord/core';
import type { ScoredApplicationCommand } from 'discord-mana';
import { client } from '@/shared/lib/client';

/** Uses a command of an app on a message or on someone. */
export const runTargetCommand = ({ id }: Channel, command: ScoredApplicationCommand, targetId: string) => {
  const { applicationId, rootCommand } = command;
  const { applications } = client.commands.getUsable(id, command.type as number);
  const application = applications.find((app) => app.id === applicationId);

  if (application && rootCommand) {
    void client.commands.execute(id, application, { command: rootCommand as unknown as Command, targetId });
  }
};
