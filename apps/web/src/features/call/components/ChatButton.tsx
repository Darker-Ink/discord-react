import { intl, t } from '@discord/i18n';
import clsx from 'clsx';
import { ChatIcon, LoadingDots, Text } from 'discord-mana';
import { useId } from 'react';
import { useIsInCall } from '@/features/call/hooks/useIsInCall';
import { setCallChatOpen, useIsCallChatOpen } from '@/features/call/lib/callScreens';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useIsTyping } from '@/shared/hooks/useIsTyping';
import { CallButton } from './CallButton';
import styles from './ChatButton.module.css';

const MAX_COUNT = 99;

/** Opens the messages of a voice channel. It says when there's something new, and when someone types. */
export const ChatButton = ({ channelId }: { channelId: string }) => {
  const maskId = useId();
  const isOpen = useIsCallChatOpen(channelId);
  const isInCall = useIsInCall(channelId);
  const isTyping = useIsTyping(channelId);

  const { unreadCount, mentionCount } = useClientStore('readStates', ({ readStates }) => ({
    unreadCount: readStates.get(channelId)?.unreadCount ?? 0,
    mentionCount: readStates.get(channelId)?.mentionCount ?? 0,
  }));

  const hasBadge = isInCall && unreadCount > 0;
  const count = mentionCount || unreadCount;
  const label = intl.string(isOpen ? t.CALL_CHAT_HIDE : t.VIDEO_CALL_SHOW_CHAT);

  const spokenLabel = [
    label,
    mentionCount > 0 && intl.formatToPlainString(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_MENTIONS, { mentionCount }),
    unreadCount > 0 && intl.string(t.GUILD_SIDEBAR_CHANNEL_A11Y_LABEL_UNREAD),
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <CallButton
      label={label}
      aria-label={spokenLabel}
      tooltipPosition="bottom"
      onClick={() => setCallChatOpen(channelId, !isOpen)}
    >
      <span className={styles.icon}>
        <svg width={24} height={24} viewBox="0 0 24 24">
          <mask id={maskId}>
            <rect fill="white" width="100%" height="100%" />
            {isTyping && <LoadingDots x={6} y={8} dotRadius={1.6} className={styles.dots} />}
            {hasBadge && <circle cx={20} cy={19} r={10} fill="black" />}
          </mask>

          <g mask={`url(#${maskId})`}>
            <ChatIcon size="custom" width={24} height={24} color="currentColor" />
          </g>
        </svg>

        {hasBadge && (
          <Text
            className={clsx(styles.count, mentionCount > 0 && styles.mentions)}
            variant="body-xs/normal"
            color="none"
            tag="span"
          >
            {count > MAX_COUNT ? `${MAX_COUNT}+` : count}
          </Text>
        )}
      </span>
    </CallButton>
  );
};
