import type { Message } from '@discord-react/core';
import { startsGroup } from './startsGroup';

export type HiddenReason = 'blocked' | 'ignored';

export interface MessageItem {
  type: 'message';
  key: string;
  message: Message;
  isGroupStart: boolean;
}

export interface DividerItem {
  type: 'divider';
  key: string;

  /** Only when a new day starts here. */
  day: string | null;

  isUnread: boolean;
  isBeforeGroup: boolean;
}

/** Messages by people the user doesn't want to see. */
export interface HiddenItem {
  type: 'hidden';
  key: string;
  reason: HiddenReason;
  messages: MessageItem[];
}

export type StreamItem = MessageItem | DividerItem | HiddenItem;

interface StreamOptions {
  viewerId: string;

  /** The red line goes above this message. */
  firstUnreadId: string | null;

  formatDay: (timestamp: string) => string;
  getHiddenReason: (message: Message) => HiddenReason | null;
}

/** The user's messages keep their nonce as the key, so they stay the same row when they've been sent. */
const getKey = ({ id, nonce, author }: Message, viewerId: string) => {
  return author.id === viewerId && nonce ? String(nonce) : id;
};

const addMessage = (items: StreamItem[], item: MessageItem, reason: HiddenReason | null) => {
  const last = items.at(-1);

  if (!reason) {
    items.push(item);
  } else if (last?.type === 'hidden' && last.reason === reason) {
    last.messages.push(item);
  } else {
    items.push({ type: 'hidden', key: `hidden-${item.key}`, reason, messages: [item] });
  }
};

/** Everything between the start and the end of the loaded messages, oldest first. */
export const buildStream = (
  messages: Message[],
  { viewerId, firstUnreadId, formatDay, getHiddenReason }: StreamOptions,
): StreamItem[] => {
  const items: StreamItem[] = [];

  let previous: Message | null = null;
  let previousDay: string | null = null;
  let previousReason: HiddenReason | null = null;

  for (const message of messages) {
    const day = formatDay(message.timestamp);
    const reason = getHiddenReason(message);
    const isNewDay = day !== previousDay;
    const isUnread = message.id === firstUnreadId;
    const hasDivider = isNewDay || isUnread;
    const isAfterHidden = reason !== previousReason;
    const isGroupStart = !previous || hasDivider || isAfterHidden || startsGroup(previous, message);

    if (hasDivider) {
      items.push({
        type: 'divider',
        key: isNewDay ? day : 'unread',
        day: isNewDay ? day : null,
        isUnread,
        isBeforeGroup: !isNewDay,
      });
    }

    addMessage(items, { type: 'message', key: getKey(message, viewerId), message, isGroupStart }, reason);

    previous = message;
    previousDay = day;
    previousReason = reason;
  }

  return items;
};
