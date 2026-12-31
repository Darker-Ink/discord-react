interface ChatViewProps {
  channelId: string;

  /** Scrolls to this message. */
  messageId: string | null;
}

export const ChatView = ({ channelId }: ChatViewProps) => <main>{channelId}</main>;
