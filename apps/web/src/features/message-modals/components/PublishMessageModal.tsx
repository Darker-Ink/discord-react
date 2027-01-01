import { useEffect, useState } from 'react';
import { ConfirmModal, Spinner, Stack, Text, TextButton, type ModalRenderProps } from 'discord-mana';
import { pluralize } from '@/shared/lib/pluralize';
import type { MessageReference } from '@discord-react/core';
import { client } from '@/shared/lib/client';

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

  const target = followerCount ? <strong>{pluralize(followerCount, 'server')}</strong> : 'all servers';

  const openInsights = () => {
    props.onClose();
    onOpenInsights?.();
  };

  return (
    <ConfirmModal
      {...props}
      title="Are you sure?"
      confirmText="Confirm"
      variant="primary"
      onConfirm={() => client.messages.publish(message)}
    >
      {followerCount === null ? (
        <Spinner />
      ) : (
        <Stack gap={20}>
          <Text variant="body-md/normal">
            This message will be sent to {target} following this channel. You can edit or delete this message later, and
            it will update correspondingly in each following server.
          </Text>

          {onOpenInsights && (
            <Text variant="body-sm/normal">
              Announcement stats can be found in{' '}
              <TextButton text="Server Insights." textVariant="body-sm/normal" onClick={openInsights} />
            </Text>
          )}
        </Stack>
      )}
    </ConfirmModal>
  );
};
