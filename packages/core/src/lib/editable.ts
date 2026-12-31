import { MessageType } from 'discord-api-types/v10';
import type { Message } from '@core/types';

const EDITABLE_TYPES = new Set([MessageType.Default, MessageType.Reply]);

/** Whether the user can change the text. Forwarded messages and ones that aren't sent yet can't be edited. */
export const canEditMessage = (message: Message, userId: string | undefined) => {
  return (
    message.author.id === userId &&
    EDITABLE_TYPES.has(message.type) &&
    !message.sendState &&
    !message.message_snapshots?.length
  );
};
