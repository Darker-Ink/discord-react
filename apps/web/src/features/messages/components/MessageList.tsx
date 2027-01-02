import { getIgnoredMentions, type Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { MediaViewerProvider, MessageActionsContext, MessagesWrapper, NewMessagesBar } from 'discord-mana';
import { useCallback, useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useChannelAbilities } from '@/features/messages/hooks/useChannelAbilities';
import { useEscapeKey } from '@/features/messages/hooks/useEscapeKey';
import { useHistory } from '@/features/messages/hooks/useHistory';
import { useJump } from '@/features/messages/hooks/useJump';
import { MessageContext, type MessageContextValue } from '@/features/messages/hooks/useMessageContext';
import { useMessageScroll } from '@/features/messages/hooks/useMessageScroll';
import { useViewerOptions } from '@/features/page-menus';
import { handleJumpToTop } from '@/features/messages/lib/jumpRequests';
import { useMessageGroupSpacing } from '@/shared/hooks/useMessageGroupSpacing';
import { useNavigation } from '@/shared/hooks/useNavigation';
import { useQuickReplies } from '@/features/messages/hooks/useQuickReplies';
import { useReading } from '@/features/messages/hooks/useReading';
import { useStream } from '@/features/messages/hooks/useStream';
import { useUnread } from '@/features/messages/hooks/useUnread';
import { useChannelName } from '@/shared/hooks/useChannelName';
import { useIsPost } from '@/shared/hooks/useIsPost';
import { useChannel, useCurrentUser, useGuildSettings, useMember } from '@/shared/hooks/useEntities';
import { useShortcutTarget } from '@/shared/hooks/useShortcutTarget';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { HistoryBar } from './HistoryBar';
import { MessageScroller } from './MessageScroller';
import { MessageStream } from './MessageStream';

interface MessageListProps {
  channelId: string;

  /** Scrolls to this message. */
  messageId: string | null;

  /** Shows only what's written, like a page. */
  isPage?: boolean;
}

interface ChannelMessagesProps extends Omit<MessageListProps, 'channelId'> {
  channel: Channel;
}

const ChannelMessages = ({ channel, messageId, isPage = false }: ChannelMessagesProps) => {
  const { id: channelId } = channel;
  const guildId = channel.guild_id ?? null;
  const userId = useCurrentUser()?.id ?? '';
  const member = useMember(guildId, userId);
  const settings = useGuildSettings(guildId);
  const name = useChannelName(channel);
  const viewerOptions = useViewerOptions();
  const channelAbilities = useChannelAbilities(channel);
  const messageGroupSpacing = useMessageGroupSpacing();
  const [, navigate] = useLocation();

  const isPost = useIsPost(channel);

  const { history, loader } = useHistory(channelId);
  const { jump, jumpTo } = useJump(messageId);
  const { markerId, firstUnreadId, bar } = useUnread(channel, history, userId);

  const { isAtEnd, goToEnd, onScroll, attach } = useMessageScroll({
    channelId,
    isPost,
    history,
    loader,
    jump,
    firstUnreadId,
  });

  const items = useStream({
    history,
    viewerId: userId,
    postId: isPost ? channelId : null,
    isLinked: Boolean(channel.linked_lobby),
    firstUnreadId,
  });

  const actions = useNavigation(channelId, jumpTo);

  useReading(channelId);

  // Threads start with the message that they were made from, or the one with the closest id.
  useEffect(() => {
    return handleJumpToTop(channelId, () => jumpTo(channelId, { isInstant: true, isQuiet: true }));
  }, [channelId, jumpTo]);

  /** The address can have a message in it, which isn't what the user is looking at anymore. */
  const goToPresent = useCallback(() => {
    if (messageId) {
      navigate(getChannelPath(guildId, channelId), { replace: true });
    }

    goToEnd(true);
  }, [messageId, navigate, guildId, channelId, goToEnd]);

  const readEverything = useCallback(() => void client.readStates.markRead(channelId), [channelId]);

  const onEscape = useCallback(() => {
    readEverything();
    goToPresent();
  }, [readEverything, goToPresent]);

  useEscapeKey(channelId, onEscape);

  useShortcutTarget('readServer', () => goToEnd(true));

  useShortcutTarget('jumpToFirstUnread', () => {
    const { lastReadId, unreadCount } = client.stores.readStates.getState().readStates.get(channelId) ?? {};

    if (lastReadId && unreadCount) {
      jumpTo(lastReadId, { kind: 'after' });
    }
  });

  useQuickReplies({ channelId, messages: history.messages, abilities: channelAbilities, viewerId: userId, jumpTo });

  const context = useMemo(
    (): MessageContextValue => ({
      guildId,
      viewer: { userId, member, ...getIgnoredMentions(settings) },
      posterId: isPost ? (channel.owner_id ?? null) : null,
      channelAbilities,
      isPage,
      jumpTo,
    }),
    [guildId, userId, member, settings, isPost, channel.owner_id, channelAbilities, isPage, jumpTo],
  );

  return (
    <MessageContext.Provider value={context}>
      <MessageActionsContext.Provider value={actions}>
        <MediaViewerProvider moreMenuOptions={viewerOptions}>
          <MessagesWrapper
            messageGroupSpacing={messageGroupSpacing}
            newMessagesBar={
              bar && (
                <NewMessagesBar
                  {...bar}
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
              label={intl.formatToPlainString(t.CHANNEL_MESSAGES_A11Y_LABEL, { channelName: name })}
              isAtEnd={isAtEnd}
              isPage={isPage}
              isPost={isPost}
              hasPostActions={items.some(({ type }) => type === 'post-actions')}
              attach={attach}
              onScroll={onScroll}
            >
              <MessageStream channel={channel} items={items} jump={jump} unreadDividerRef={attach.unreadDivider} />
            </MessageScroller>
          </MessagesWrapper>
        </MediaViewerProvider>
      </MessageActionsContext.Provider>
    </MessageContext.Provider>
  );
};

/** The messages of a channel, between its header and the input. */
export const MessageList = ({ channelId, ...props }: MessageListProps) => {
  const channel = useChannel(channelId);

  return channel && <ChannelMessages channel={channel} {...props} />;
};
