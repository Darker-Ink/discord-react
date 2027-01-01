import { useEffect, useState } from 'react';
import { ConfirmModal, Spinner, Stack, Text, type ModalRenderProps } from 'discord-mana';
import { messageConfirms } from '@/features/message-modals/lib/messageConfirms';
import type { MessageReference } from '@discord/core';
import { client } from '@/shared/lib/client';
import { intl, t } from '@discord/i18n';
import styles from './PublishMessageModal.module.css';

interface PublishMessageModalProps extends ModalRenderProps {
  message: MessageReference;

  /** Opens the server's announcement stats. The text about it is left out without this. */
  onOpenInsights?: () => void;
}

/** Null while it loads. Without an answer it's 0, and the text doesn't mention a number. */
const useFollowerCount = (channelId: string) => {
  const [count, setCount] = useState<number | null>(null);

  useEffect(() => {
    let isCurrent = true;

    void client.channels
      .getFollowerStats(channelId)
      .catch(() => undefined)
      .then((stats) => {
        if (isCurrent) {
          setCount(stats?.guilds_following ?? 0);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [channelId]);

  return count;
};

export const PublishMessageModal = ({ message, onOpenInsights, ...props }: PublishMessageModalProps) => {
  const followerCount = useFollowerCount(message.channel_id);

  const publish = async () => {
    try {
      await client.messages.publish(message);
    } catch (error) {
      void messageConfirms.publishFailed.open({ error });
    }
  };

  const openInsights = () => {
    props.onClose();
    onOpenInsights?.();
  };

  const renderText = () => {
    if (followerCount === null) {
      return <Spinner />;
    }

    if (followerCount === 0) {
      return <Text variant="body-md/normal">{intl.string(t.PUBLISH_FOLLOWED_NEWS_BODY)}</Text>;
    }

    return (
      <Stack gap={20}>
        <Text variant="body-sm/normal">
          {intl.format(t.PUBLISH_FOLLOWED_NEWS_BODY_REACH, { numGuildsFollowing: followerCount })}
        </Text>

        {onOpenInsights && (
          <Text variant="body-sm/normal">
            {intl.format(t.PUBLISH_FOLLOWED_NEWS_BODY_SETTINGS_INSIGHTS, { onClick: openInsights })}
          </Text>
        )}
      </Stack>
    );
  };

  return (
    <ConfirmModal
      {...props}
      title={intl.string(t.MODIFY_FOLLOWED_NEWS_HEADER)}
      confirmText={intl.string(t.CONFIRM)}
      variant="primary"
      onConfirm={publish}
    >
      <div className={styles.text}>{renderText()}</div>
    </ConfirmModal>
  );
};
