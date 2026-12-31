import type { Channel } from '@discord-react/core';
import { MediaViewerProvider, MessageActionsContext, MessagesWrapper, NewMessagesBar } from 'discord-mana';
import { useCallback, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useChannelAbilities } from '@/features/messages/hooks/useChannelAbilities';
import { useEscapeKey } from '@/features/messages/hooks/useEscapeKey';
import { useHistory } from '@/features/messages/hooks/useHistory';
import { useJump } from '@/features/messages/hooks/useJump';
import { MessageContext, type MessageContextValue } from '@/features/messages/hooks/useMessageContext';
import { useMessageScroll } from '@/features/messages/hooks/useMessageScroll';
import { useNavigation } from '@/shared/hooks/useNavigation';
import { useReading } from '@/features/messages/hooks/useReading';
import { useRequestMembers } from '@/features/messages/hooks/useRequestMembers';
import { useStream } from '@/features/messages/hooks/useStream';
import { useUnreadCount } from '@/features/messages/hooks/useUnreadCount';
import { useUnreadMarker } from '@/features/messages/hooks/useUnreadMarker';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useChannel, useCurrentUser, useGuildSettings, useMember } from '@/shared/hooks/useEntities';
import { getChannelPath } from '@/shared/lib/routes';
import { HistoryBar } from './HistoryBar';
import { MessageScroller } from './MessageScroller';
import { MessageStream } from './MessageStream';

interface MessageListProps {
  channelId: string;

  /** Scrolls to this message. */
  messageId: string | null;
}

const ChannelMessages = ({ channel, messageId }: { channel: Channel; messageId: string | null }) => {
  const { id: channelId } = channel;
  const guildId = channel.guild_id ?? null;
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, userId);
  const settings = useGuildSettings(guildId);
  const name = useChannelName(channel);
  const channelAbilities = useChannelAbilities(channel);
  const [, navigate] = useLocation();

  const { history, loader } = useHistory(channelId);
  const { jump, jumpTo } = useJump(messageId);
  const { isAtEnd, goToEnd, onScroll, attach } = useMessageScroll({ channelId, history, loader, jump });
  const { isReading, markRead } = useReading({ channelId, lastMessageId: channel.last_message_id, isAtEnd });
  const { markerId, clearMarker } = useUnreadMarker(channelId, isReading);
  const unread = useUnreadCount(channel, history, userId);
  const items = useStream({ history, viewerId: userId, markerId });
  const actions = useNavigation(channelId, jumpTo);

  useRequestMembers(guildId, history.messages);

  /** The address can have a message in it, which isn't what the user is looking at anymore. */
  const goToPresent = useCallback(() => {
    if (messageId) {
      navigate(getChannelPath(guildId, channelId), { replace: true });
    }

    goToEnd(true);
  }, [messageId, navigate, guildId, channelId, goToEnd]);

  const readEverything = useCallback(() => {
    markRead();
    clearMarker();
  }, [markRead, clearMarker]);

  const onEscape = useCallback(() => {
    readEverything();
    goToPresent();
  }, [readEverything, goToPresent]);

  useEscapeKey(channelId, onEscape);

  const context = useMemo(
    (): MessageContextValue => ({ guildId, viewer: { userId, member, settings }, channelAbilities, jumpTo }),
    [guildId, userId, member, settings, channelAbilities, jumpTo],
  );

  return (
    <MessageContext.Provider value={context}>
      <MessageActionsContext.Provider value={actions}>
        <MediaViewerProvider>
          <MessagesWrapper
            newMessagesBar={
              unread &&
              !isReading && (
                <NewMessagesBar
                  count={unread.count}
                  since={unread.since}
                  estimated={unread.isEstimated}
                  onJumpToUnread={markerId ? () => jumpTo(markerId, { kind: 'after' }) : undefined}
                  onMarkAsRead={readEverything}
                />
              )
            }
            jumpToPresentBar={
              <HistoryBar
                history={history}
                returnId={jump?.returnId}
                onRetry={loader.retry}
                onReturn={jumpTo}
                onGoToEnd={goToPresent}
              />
            }
          >
            <MessageScroller
              channel={channel}
              history={history}
              label={`Messages in ${name}`}
              isAtEnd={isAtEnd}
              attach={attach}
              onScroll={onScroll}
            >
              <MessageStream items={items} jump={jump} unreadDividerRef={attach.unreadDivider} />
            </MessageScroller>
          </MessagesWrapper>
        </MediaViewerProvider>
      </MessageActionsContext.Provider>
    </MessageContext.Provider>
  );
};

/** The messages of a channel, between its header and the input. */
export const MessageList = ({ channelId, messageId }: MessageListProps) => {
  const channel = useChannel(channelId);

  return channel && <ChannelMessages channel={channel} messageId={messageId} />;
};
