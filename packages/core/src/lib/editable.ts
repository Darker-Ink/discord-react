import { MessageFlags, MessageReferenceType, MessageType } from 'discord-api-types/v10';
import type { Message } from '@core/types';

const EDITABLE_TYPES = new Set([MessageType.Default, MessageType.Reply]);

/** Whether the user can change the text. Polls, voice messages, forwarded messages and ones that aren't sent yet can't be edited. */
export const canEditMessage = (message: Message, userId: string | undefined) => {
  return (
    message.author.id === userId &&
    EDITABLE_TYPES.has(message.type) &&
    !message.sendState &&
    !message.poll &&
    !((message.flags ?? 0) & MessageFlags.IsVoiceMessage) &&
    message.message_reference?.type !== MessageReferenceType.Forward
  );
};
