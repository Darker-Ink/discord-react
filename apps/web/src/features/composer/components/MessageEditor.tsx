import type { Message } from '@discord-react/core';
import { useChannel } from '@/shared/hooks/useEntities';
import { MessageEditorInput } from './MessageEditorInput';

/** The input that a message turns into while it's being edited. */
export const MessageEditor = ({ message }: { message: Message }) => {
  const channel = useChannel(message.channel_id);

  return channel && <MessageEditorInput channel={channel} message={message} />;
};
