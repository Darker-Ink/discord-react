import type { Channel } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { Button, Dialog, MessageActionsContext, PinIcon, Spinner, Text } from 'discord-mana';
import { useCallback, useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useRequestMembers } from '@/features/messages';
import { useHasUnreadPins } from '@/features/pins/hooks/useHasUnreadPins';
import { usePins } from '@/features/pins/hooks/usePins';
import { NavigableScroller } from '@/shared/components/NavigableScroller';
import { useLoadNearEnd } from '@/shared/hooks/useLoadNearEnd';
import { useNavigation } from '@/shared/hooks/useNavigation';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import { NoPins } from './NoPins';
import { PinTip } from './PinTip';
import { PinnedMessage } from './PinnedMessage';
import styles from './PinsPopout.module.css';

interface PinsPopoutProps {
  channel: Channel;
  onClose: () => void;
}

export const PinsPopout = ({ channel, onClose }: PinsPopoutProps) => {
  const { id: channelId } = channel;
  const guildId = channel.guild_id ?? null;
  const [, navigate] = useLocation();
  const { items: pins, status, hasMore } = usePins(channelId);
  const loadMore = useCallback(() => void client.messages.loadPins(channelId), [channelId]);
  const { ref, onScroll } = useLoadNearEnd(loadMore);
  const canLoadMore = status === 'loaded' && hasMore;
  const messages = useMemo(() => pins.map(({ message }) => message), [pins]);
  const hasUnread = useHasUnreadPins(channelId);
  const title = intl.string(t.PINNED_MESSAGES);

  // Discord also shows this when they couldn't be loaded.
  const isEmpty = status !== 'loading' && pins.length === 0;

  const jumpTo = (messageId: string) => {
    onClose();
    navigate(getChannelPath(guildId, channelId, messageId));
  };

  const actions = useNavigation(channelId, jumpTo);

  useRequestMembers(guildId, messages);

  useEffect(() => {
    if (hasUnread) {
      void client.readStates.markPinsRead(channelId);
    }
  }, [hasUnread, channelId]);

  return (
    <Dialog className={styles.popout} aria-label={title}>
      <header className={styles.header}>
        <PinIcon className={styles.icon} color="currentColor" />

        <Text variant="body-lg/semibold" color="interactive-text-active">
          {title}
        </Text>
      </header>

      <NavigableScroller id="pins" ref={ref} className={styles.messages} onScroll={canLoadMore ? onScroll : undefined}>
        <MessageActionsContext.Provider value={actions}>
          {messages.map((message) => (
            <PinnedMessage key={message.id} message={message} onJump={() => jumpTo(message.id)} />
          ))}
        </MessageActionsContext.Provider>

        {status === 'loading' && (
          <div className={pins.length > 0 ? styles.loadingMore : styles.loading}>
            <Spinner />
          </div>
        )}

        {canLoadMore && (
          <div className={styles.more}>
            <Button
              variant="secondary"
              size="sm"
              fullWidth
              text={intl.string(t.LOAD_MORE_MESSAGES)}
              onClick={loadMore}
            />
          </div>
        )}

        {isEmpty && <NoPins isPrivate={!guildId} />}
      </NavigableScroller>

      {isEmpty && <PinTip isPrivate={!guildId} />}
    </Dialog>
  );
};
