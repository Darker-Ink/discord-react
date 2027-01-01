import { isNewer, type History, type Message } from '@discord/core';
import type { Jump } from '@/features/messages/hooks/useJump';

/** The message to go to. Undefined when it isn't loaded. */
export const findJumpTarget = (
  { messages, hasMoreBefore }: History,
  { messageId, kind }: Jump,
): Message | undefined => {
  if (kind === 'exact') {
    return messages.find(({ id }) => id === messageId);
  }

  const isInLoadedPart = !hasMoreBefore || isNewer(messageId, messages.at(0)?.id);

  return isInLoadedPart ? messages.find(({ id }) => isNewer(id, messageId)) : undefined;
};

/** What's the closest when a message was deleted. */
export const findNearestMessage = ({ messages }: History, messageId: string) => {
  return messages.find(({ id }) => isNewer(id, messageId)) ?? messages.at(-1);
};
