import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatIcon, HeaderBar, XSmallIcon } from 'discord-mana';
import { setCallChatOpen } from '@/features/call/lib/callScreens';
import { Conversation } from '@/features/chat';
import { ThreadPanelFrame } from '@/features/threads';
import { useChannelName } from '@/shared/hooks/useChannelName';
import styles from './CallChat.module.css';

interface CallChatProps {
  channel: Channel;

  /** Scrolls to this message. */
  messageId: string | null;
}

/** The messages of a voice channel, next to its call. */
export const CallChat = ({ channel, messageId }: CallChatProps) => (
  <ThreadPanelFrame kind="call">
    <HeaderBar
      aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
      toolbar={
        <HeaderBar.Icon
          icon={XSmallIcon}
          tooltip={intl.string(t.CLOSE)}
          onClick={() => setCallChatOpen(channel.id, false)}
        />
      }
    >
      <HeaderBar.ChannelIcon icon={ChatIcon} aria-label={intl.string(t.CALL_CHAT_CHANNEL)} />
      <HeaderBar.Title>{useChannelName(channel)}</HeaderBar.Title>
    </HeaderBar>

    <div className={styles.chat}>
      <Conversation channel={channel} messageId={messageId} isInPanel />
    </div>
  </ThreadPanelFrame>
);
