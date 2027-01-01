import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { AdvancedScrollerThin, Button, Dialog, MessageActionsContext, PinIcon, Spinner, Text } from 'discord-mana';
import { useEffect, useMemo } from 'react';
import { useLocation } from 'wouter';
import { useRequestMembers } from '@/features/messages';
import { useHasUnreadPins } from '@/features/pins/hooks/useHasUnreadPins';
import { usePins } from '@/features/pins/hooks/usePins';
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
  const { pins, status, hasMore, loadMore } = usePins(channelId);
  const messages = useMemo(() => pins.map(({ message }) => message), [pins]);
  const hasUnread = useHasUnreadPins(channelId);
  const title = intl.string(t.PINNED_MESSAGES);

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

      <AdvancedScrollerThin className={styles.messages} role="list" aria-label={title}>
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

        {status === 'loaded' && hasMore && (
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

        {status === 'failed' && (
          <Text variant="body-md/medium" className={styles.failed}>
            {intl.string(t.PINS_NOT_LOADED)}
          </Text>
        )}

        {status === 'loaded' && pins.length === 0 && <NoPins isPrivate={!guildId} />}
      </AdvancedScrollerThin>

      {status === 'loaded' && pins.length === 0 && <PinTip isPrivate={!guildId} />}
    </Dialog>
  );
};
