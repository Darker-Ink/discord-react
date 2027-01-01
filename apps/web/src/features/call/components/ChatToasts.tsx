import type { Message } from '@discord/core';
import { ThemeProvider, ThemeTypes } from 'discord-mana';
import { useState } from 'react';
import { useNewMessages } from '@/features/call/hooks/useNewMessages';
import { ChatToast } from './ChatToast';
import styles from './ChatToasts.module.css';

interface ChatToastsProps {
  channelId: string;
  onOpen: (message: Message) => void;
}

/** New messages over a call, for a moment. They stay while the mouse is on them. */
export const ChatToasts = ({ channelId, onOpen }: ChatToastsProps) => {
  const [isHovered, setHovered] = useState(false);
  const messages = useNewMessages(channelId, isHovered);

  return (
    <ThemeProvider theme={ThemeTypes.DARK}>
      {(themeClass) => (
        <div
          className={`${themeClass} ${styles.toasts}`}
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          {messages.map((message) => (
            <ChatToast key={message.id} message={message} onClick={() => onOpen(message)} />
          ))}
        </div>
      )}
    </ThemeProvider>
  );
};
