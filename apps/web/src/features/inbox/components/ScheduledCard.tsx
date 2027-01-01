import { MessageFlags, ScheduledMessageState, SILENT_PREFIX, type ScheduledMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { AttachmentIcon, CircleXIcon, ClockIcon, PencilIcon, SendMessageIcon, Text } from 'discord-mana';
import { useState } from 'react';
import { EditInput } from '@/features/composer';
import { describeFailure } from '@/features/inbox/lib/describeFailure';
import { jump } from '@/features/inbox/lib/jump';
import { cancel, changeContent, sendNow } from '@/features/inbox/lib/scheduledActions';
import { messageModals } from '@/features/message-modals';
import { useChannel } from '@/shared/hooks/useEntities';
import { CardButton } from './CardButton';
import { CardMessage } from './CardMessage';
import { CardStatus } from './CardStatus';
import { ChannelCardHeader } from './ChannelCardHeader';
import { InboxCard } from './InboxCard';
import { InboxSpinner } from './InboxSpinner';
import { MissingCard } from './MissingCard';
import styles from './ScheduledCard.module.css';

/** With `@silent` in front when it's sent without a notification, as it was typed. */
const getTypedText = ({ create_args: { content, flags = 0 } }: ScheduledMessage) => {
  return flags & MessageFlags.SuppressNotifications ? `${SILENT_PREFIX} ${content}` : content;
};

const ScheduledStatus = ({ scheduled: { state, send_at_timestamp: sendAt } }: { scheduled: ScheduledMessage }) => {
  return state === ScheduledMessageState.Scheduled ? (
    <CardStatus>
      {intl.formatToPlainString(t.SCHEDULED_MESSAGES_SUCCESSFULLY_CREATED, { timestamp: Date.parse(sendAt) })}
    </CardStatus>
  ) : (
    <CardStatus isError>{describeFailure(state)}</CardStatus>
  );
};

const AttachmentCount = ({ count }: { count: number }) => (
  <div className={styles.attachments}>
    <AttachmentIcon size="xs" color="currentColor" />

    <Text variant="body-sm/normal" color="text-subtle">
      {intl.format(t.SCHEDULED_MESSAGE_ATTACHMENT_COUNT, { count })}
    </Text>
  </div>
);

/** A message that's sent later, and what can still be changed about it. */
export const ScheduledCard = ({ scheduled }: { scheduled: ScheduledMessage }) => {
  const {
    scheduled_message_id: id,
    create_args: { channel_id: channelId },
    send_at_timestamp: sendAt,
    message_preview: preview,
    attachment_uploads: attachments = [],
  } = scheduled;

  const channel = useChannel(channelId);
  const [isEditing, setIsEditing] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  /** It takes a moment until it's gone. */
  const leave = async (action: (id: string) => Promise<void>) => {
    setIsLeaving(true);
    await action(id);
    setIsLeaving(false);
  };

  const cancelButton = (
    <CardButton
      label={intl.string(t.SCHEDULED_MESSAGE_CANCEL)}
      icon={CircleXIcon}
      disabled={isLeaving}
      onClick={() => void leave(cancel)}
    />
  );

  if (!channel) {
    return (
      <MissingCard className={styles.missing} button={cancelButton}>
        {intl.string(t.SCHEDULED_MESSAGE_CHANNEL_NOT_FOUND)}
      </MissingCard>
    );
  }

  const save = async (content: string) => {
    await changeContent(id, content);
    setIsEditing(false);

    return true;
  };

  return (
    <InboxCard>
      <ChannelCardHeader
        itemId={`header-${id}`}
        channel={channel}
        status={<ScheduledStatus scheduled={scheduled} />}
        onOpen={(event) => jump(channel.id, event)}
        buttons={
          <>
            <CardButton
              label={intl.string(t.SCHEDULED_MESSAGE_SEND_NOW)}
              icon={SendMessageIcon}
              disabled={isLeaving}
              onClick={() => void leave(sendNow)}
            />

            <CardButton
              label={intl.string(t.SCHEDULED_MESSAGE_EDIT_CONTENT)}
              icon={PencilIcon}
              disabled={isLeaving}
              onClick={() => setIsEditing(true)}
            />

            <CardButton
              label={intl.string(t.SCHEDULED_MESSAGE_EDIT_TIME)}
              icon={ClockIcon}
              disabled={isLeaving}
              onClick={() => {
                void messageModals.editScheduledMessage.open({ scheduledMessageId: id, value: new Date(sendAt) });
              }}
            />

            {cancelButton}
          </>
        }
      />

      {isLeaving ? (
        <InboxSpinner />
      ) : (
        <>
          <CardMessage
            channel={channel}
            message={{ ...preview, timestamp: sendAt }}
            className={attachments.length > 0 ? styles.withAttachments : undefined}
          >
            {isEditing ? (
              <EditInput
                channel={channel}
                initialText={getTypedText(scheduled)}
                onCancel={() => setIsEditing(false)}
                onSave={save}
              />
            ) : undefined}
          </CardMessage>

          {attachments.length > 0 && <AttachmentCount count={attachments.length} />}
        </>
      )}
    </InboxCard>
  );
};
