import type { Message } from '@discord/core';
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

/** The reactions and buttons of a post, below its first message. */
export interface PostActionsItem {
  type: 'post-actions';
  key: string;
}

export type StreamItem = MessageItem | DividerItem | HiddenItem | PostActionsItem;

const POST_ACTIONS: PostActionsItem = { type: 'post-actions', key: 'post-actions' };

interface StreamOptions {
  viewerId: string;

  /** The post in a forum that the messages are in. */
  postId: string | null;

  /** All messages before these are loaded too. */
  isComplete: boolean;

  /** The channel is connected to a game. */
  isLinked: boolean;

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
  { viewerId, postId, isComplete, isLinked, firstUnreadId, formatDay, getHiddenReason }: StreamOptions,
): StreamItem[] => {
  const items: StreamItem[] = [];

  /** The message with the avatar and name. The ones below it are compared to this one, not to each other. */
  let groupStart: Message | null = null;

  let previousDay: string | null = null;
  let previousReason: HiddenReason | null = null;

  // Its first message was deleted.
  if (postId && isComplete && messages.at(0)?.id !== postId) {
    items.push(POST_ACTIONS);
  }

  for (const message of messages) {
    const day = formatDay(message.timestamp);
    const reason = getHiddenReason(message);
    const isNewDay = day !== previousDay;
    const isPost = message.id === postId;
    const isUnread = message.id === firstUnreadId && !isPost;
    const hasDivider = isNewDay || isUnread;
    const isAfterHidden = reason !== previousReason;

    // The line for new messages can go through a group.
    const isGroupStart = !groupStart || isNewDay || isAfterHidden || startsGroup(groupStart, message, isLinked);

    if (hasDivider) {
      items.push({
        type: 'divider',
        key: isNewDay ? day : 'unread',
        day: isNewDay ? day : null,
        isUnread,
        isBeforeGroup: !isNewDay && isGroupStart,
      });
    }

    addMessage(items, { type: 'message', key: getKey(message, viewerId), message, isGroupStart }, reason);

    if (isGroupStart) {
      groupStart = message;
    }

    if (isPost) {
      items.push(POST_ACTIONS);
      groupStart = null;
    }

    previousDay = day;
    previousReason = reason;
  }

  return items;
};
