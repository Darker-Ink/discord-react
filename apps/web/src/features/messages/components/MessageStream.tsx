import { MessageType, type Channel } from '@discord/core';
import { MessageDivider } from 'discord-mana';
import { Fragment, memo, type Ref } from 'react';
import type { Jump } from '@/features/messages/hooks/useJump';
import type { StreamItem } from '@/features/messages/lib/buildStream';
import { HiddenMessages } from './HiddenMessages';
import { MessageRow } from './MessageRow';
import { PostActions } from './PostActions';
import { PostReplyStart } from './PostReplyStart';
import { ThreadStarter } from './ThreadStarter';

interface MessageStreamProps {
  channel: Channel;
  items: StreamItem[];
  jump: Jump | null;
  unreadDividerRef: Ref<HTMLDivElement>;
}

/** The loaded messages with the lines between them. */
export const MessageStream = memo(({ channel, items, jump, unreadDividerRef }: MessageStreamProps) => {
  const flashId = jump?.kind === 'exact' && !jump.isQuiet ? jump.messageId : null;

  return items.map((item, index) => {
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

      case 'post-actions':
        return (
          <Fragment key={item.key}>
            <PostActions post={channel} />
            <PostReplyStart post={channel} isLast={index === items.length - 1} />
          </Fragment>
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
