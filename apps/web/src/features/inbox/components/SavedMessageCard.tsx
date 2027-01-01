import type { SavedMessage } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatArrowRightIcon, formatSpan, XSmallIcon } from 'discord-mana';
import type { KeyboardEvent, MouseEvent } from 'react';
import { jump } from '@/features/inbox/lib/jump';
import { useChannel } from '@/shared/hooks/useEntities';
import { CardButton } from './CardButton';
import { CardMessage } from './CardMessage';
import { CardStatus } from './CardStatus';
import { ChannelCardHeader } from './ChannelCardHeader';
import { InboxCard } from './InboxCard';
import { MissingCard } from './MissingCard';
import { ReminderButton } from './ReminderButton';

interface SavedMessageCardProps {
  saved: SavedMessage;
  now: number;
  onRemove: () => void;
}

const DueStatus = ({ dueAt, now }: { dueAt: number; now: number }) => {
  const duration = formatSpan(dueAt - now);

  return now > dueAt ? (
    <CardStatus isError>{intl.formatToPlainString(t.MESSAGE_REMINDERS_OVERDUE, { duration })}</CardStatus>
  ) : (
    <CardStatus>{intl.formatToPlainString(t.MESSAGE_REMINDERS_DUE_IN, { duration })}</CardStatus>
  );
};

/** A bookmark, or a reminder when it has a time. */
export const SavedMessageCard = ({ saved, now, onRemove }: SavedMessageCardProps) => {
  const { message, save_data: data } = saved;
  const channel = useChannel(data.channel_id);
  const dueAt = data.due_at ? Date.parse(data.due_at) : null;
  const open = (event: MouseEvent | KeyboardEvent) => jump(data.channel_id, event, data.message_id);

  const removeButton = (
    <CardButton
      label={intl.string(dueAt === null ? t.FOR_LATER_REMOVE : t.FOR_LATER_REMOVE_REMINDER)}
      icon={XSmallIcon}
      onClick={onRemove}
    />
  );

  if (!channel || !message) {
    return (
      <MissingCard button={removeButton}>
        {intl.string(dueAt === null ? t.FOR_LATER_BOOKMARK_DELETED : t.FOR_LATER_REMINDER_DELETED)}
      </MissingCard>
    );
  }

  return (
    <InboxCard>
      <ChannelCardHeader
        itemId={`header-${message.id}`}
        channel={channel}
        status={dueAt !== null && <DueStatus dueAt={dueAt} now={now} />}
        onOpen={open}
        buttons={
          <>
            {dueAt !== null && <ReminderButton message={message} isOverdue={now > dueAt} />}
            <CardButton label={intl.string(t.JUMP_TO_MESSAGE)} icon={ChatArrowRightIcon} onClick={open} />
            {removeButton}
          </>
        }
      />

      <CardMessage channel={channel} message={message} />
    </InboxCard>
  );
};
