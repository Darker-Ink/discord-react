import { MessageType } from '@discord/core';
import { MessageDivider } from 'discord-mana';
import { memo, type Ref } from 'react';
import type { Jump } from '@/features/messages/hooks/useJump';
import type { StreamItem } from '@/features/messages/lib/buildStream';
import { HiddenMessages } from './HiddenMessages';
import { MessageRow } from './MessageRow';
import { ThreadStarter } from './ThreadStarter';

interface MessageStreamProps {
  items: StreamItem[];
  jump: Jump | null;
  unreadDividerRef: Ref<HTMLDivElement>;
}

/** The loaded messages with the lines between them. */
export const MessageStream = memo(({ items, jump, unreadDividerRef }: MessageStreamProps) => {
  const flashId = jump?.kind === 'exact' ? jump.messageId : null;

  return items.map((item) => {
    switch (item.type) {
      case 'divider':
        return (
          <MessageDivider
            key={item.key}
            ref={item.isUnread ? unreadDividerRef : undefined}
            isUnread={item.isUnread}
            isBeforeGroup={item.isBeforeGroup}
          >
            {item.day}
          </MessageDivider>
        );

      case 'hidden':
        return <HiddenMessages key={item.key} item={item} jumpId={flashId} flashKey={jump?.key} />;

      case 'message':
        return item.message.type === MessageType.ThreadStarterMessage && item.message.referenced_message ? (
          <ThreadStarter key={item.key} message={item.message} original={item.message.referenced_message} />
        ) : (
          <MessageRow
            key={item.key}
            message={item.message}
            isGroupStart={item.isGroupStart}
            flashKey={item.message.id === flashId ? jump?.key : undefined}
          />
        );
    }
  });
});

MessageStream.displayName = 'MessageStream';
