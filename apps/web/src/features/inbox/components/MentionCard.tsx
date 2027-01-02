import type { Message } from '@discord/core';
import { intl, t } from '@discord/i18n';
import { ChatArrowRightIcon, CheckmarkLargeIcon } from 'discord-mana';
import type { KeyboardEvent, MouseEvent } from 'react';
import { jumpToMessage } from '@/features/inbox/lib/jump';
import { useChannel } from '@/shared/hooks/useEntities';
import { client } from '@/shared/lib/client';
import { CardButton } from './CardButton';
import { CardMessage } from './CardMessage';
import { ChannelCardHeader } from './ChannelCardHeader';
import { InboxCard } from './InboxCard';

export const MentionCard = ({ message }: { message: Message }) => {
  const { id, channel_id: channelId } = message;
  const channel = useChannel(channelId);
  const open = (event: MouseEvent | KeyboardEvent) => jumpToMessage(message, event);

  return (
    channel && (
      <InboxCard>
        <ChannelCardHeader
          itemId={`header-${id}`}
          channel={channel}
          onOpen={open}
          buttons={
            <>
              <CardButton label={intl.string(t.JUMP_TO_MESSAGE)} icon={ChatArrowRightIcon} onClick={open} />

              <CardButton
                label={intl.string(t.MARK_AS_READ)}
                icon={CheckmarkLargeIcon}
                onClick={() => void client.inbox.dismissMention(id)}
              />
            </>
          }
        />

        <CardMessage channel={channel} message={message} />
      </InboxCard>
    )
  );
};
