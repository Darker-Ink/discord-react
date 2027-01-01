import type { Channel } from '@discord-react/core';
import { intl, t } from '@discord-react/intl';
import { Button, HeaderBar, Text, XSmallIcon } from 'discord-mana';
import { useEffect } from 'react';
import { navigate } from 'wouter/use-browser-location';
import { Conversation, DirectMessageTitle } from '@/features/chat';
import { markNotSpam } from '@/features/message-requests/lib/requestActions';
import { useClientStore } from '@/shared/hooks/useClientStore';
import { useCurrentUser } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { getChannelPath } from '@/shared/lib/routes';
import styles from './RequestPanel.module.css';

const SpamNotice = ({ channel, onAccept }: { channel: Channel; onAccept: () => void }) => {
  const confirm = () => {
    const message = client.stores.messagePreviews.getState().latest[channel.id];

    void markNotSpam(channel.id, message, onAccept);
  };

  return (
    <div className={styles.notice}>
      <Text variant="body-sm/normal">{intl.string(t.MESSAGE_REQUESTS_CHANNEL_SIDEBAR_HAM_HEADER)}</Text>

      <div className={styles.button}>
        <Button size="sm" text={intl.string(t.MESSAGE_REQUESTS_CHANNEL_SIDEBAR_HAM_BUTTON)} onClick={confirm} />
      </div>
    </div>
  );
};

/** The conversation of a request, next to the list. An answer accepts it. */
export const RequestPanel = ({ channel, onClose }: { channel: Channel; onClose: () => void }) => {
  const currentUserId = useCurrentUser()?.id;
  const isRequest = channel.is_message_request || channel.is_spam;

  const hasAnswered = useClientStore('messages', ({ histories }) => {
    return histories[channel.id]?.messages.some(({ author }) => author.id === currentUserId) ?? false;
  });

  useEffect(() => {
    if (isRequest) {
      return;
    }

    if (hasAnswered) {
      navigate(getChannelPath(null, channel.id));
    } else {
      onClose();
    }
  }, [hasAnswered, isRequest, channel.id, onClose]);

  return (
    <section className={styles.panel}>
      <HeaderBar
        aria-label={intl.string(t.CHANNEL_HEADER_BAR_A11Y_LABEL)}
        toolbar={<HeaderBar.Icon icon={XSmallIcon} tooltip={intl.string(t.CLOSE)} onClick={onClose} />}
      >
        <DirectMessageTitle channel={channel} />
      </HeaderBar>

      {channel.is_spam && <SpamNotice channel={channel} onAccept={onClose} />}
      <Conversation channel={channel} messageId={null} />
    </section>
  );
};
