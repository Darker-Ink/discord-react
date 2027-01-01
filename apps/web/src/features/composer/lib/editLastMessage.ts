import { canEditMessage, isNewer, type Message } from '@discord/core';
import { ApplicationCommandType } from 'discord-mana';
import { recallCommand } from '@/features/commands';
import { client } from '@/shared/lib/client';
import { startEditing } from './composerStore';

const isCommandOf = (userId: string | undefined) => (message: Message) => {
  return message.usedCommand?.type === ApplicationCommandType.CHAT && message.interaction?.user.id === userId;
};

/** Edits the user's last message, or fills in their last command again when that's newer. Tells whether there's one. */
export const editLastMessage = (channelId: string) => {
  const userId = client.stores.currentUser.getState().user?.id;
  const messages = client.stores.messages.getState().histories[channelId]?.messages ?? [];
  const message = messages.findLast((candidate) => canEditMessage(candidate, userId));
  const answer = messages.findLast(isCommandOf(userId));

  if (answer?.usedCommand && !(message && isNewer(message.id, answer.id))) {
    recallCommand(channelId, answer.usedCommand);
  } else if (message) {
    startEditing(channelId, message.id);
  }

  return message !== undefined || answer !== undefined;
};
