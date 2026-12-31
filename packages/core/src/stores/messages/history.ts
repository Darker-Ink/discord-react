import type { ClientEvents } from '@core/events';
import { compareSnowflakes } from '@core/lib';
import type { Message } from '@core/types';

/** The part of a channel's messages that's loaded, without gaps. */
export interface History {
  /** Oldest first. Ones that are still sending are at the end. */
  messages: Message[];

  hasMoreBefore: boolean;
  hasMoreAfter: boolean;
  isLoading: boolean;
  hasFailed: boolean;

  /** False before the first load, and after a disconnect that could have missed messages. */
  isLoaded: boolean;
}

export const EMPTY_HISTORY: History = {
  messages: [],
  hasMoreBefore: true,
  hasMoreAfter: false,
  isLoading: false,
  hasFailed: false,
  isLoaded: false,
};

const isUnsent = ({ sendState }: Message) => sendState !== undefined;

/** Sorts, and keeps the last of messages with the same id. */
const merge = (...parts: Message[][]) => {
  const byId = new Map(parts.flat().map((message) => [message.id, message]));

  return [...byId.values()].sort((a, b) => compareSnowflakes(a.id, b.id));
};

type Loaded = Omit<ClientEvents['MESSAGES_LOADED'], 'channelId'>;

export const addLoaded = (history: History, { messages, position, isComplete }: Loaded): History => {
  const loaded = { ...history, isLoading: false, hasFailed: false, isLoaded: true };

  switch (position) {
    case 'latest':
      return {
        ...loaded,
        messages: [...messages, ...history.messages.filter(isUnsent)],
        hasMoreBefore: !isComplete,
        hasMoreAfter: false,
      };

    case 'around':
      return {
        ...loaded,
        messages: [...messages, ...history.messages.filter(isUnsent)],
        hasMoreBefore: true,
        hasMoreAfter: true,
      };

    case 'before':
      return { ...loaded, messages: merge(messages, history.messages), hasMoreBefore: !isComplete };

    case 'after':
      return { ...loaded, messages: merge(history.messages, messages), hasMoreAfter: !isComplete };
  }
};

const isSentCopy = (sent: Message) => (message: Message) => {
  return isUnsent(message) && sent.nonce !== undefined && message.nonce === sent.nonce;
};

/** For a message that was just sent, by anyone. */
export const addNew = (history: History, message: Message): History => {
  const others = history.messages.filter((other) => other.id !== message.id && !isSentCopy(message)(other));

  // There's a gap, it loads with the rest when the user scrolls down.
  if (!isUnsent(message) && (!history.isLoaded || history.hasMoreAfter)) {
    return others.length === history.messages.length ? history : { ...history, messages: others };
  }

  const firstUnsent = others.findIndex(isUnsent);
  const end = firstUnsent === -1 || isUnsent(message) ? others.length : firstUnsent;

  return { ...history, messages: others.toSpliced(end, 0, message) };
};

export const updateMessage = (history: History, id: string, update: (message: Message) => Message): History => {
  const index = history.messages.findIndex((message) => message.id === id);

  if (index === -1) {
    return history;
  }

  return { ...history, messages: history.messages.with(index, update(history.messages[index])) };
};

/** Replies show the message they're for, so they change with it. */
export const updateReferences = (history: History, id: string, update: (message: Message) => Message): History => {
  if (!history.messages.some((message) => message.referenced_message?.id === id)) {
    return history;
  }

  return {
    ...history,

    messages: history.messages.map((message) => {
      return message.referenced_message?.id === id
        ? { ...message, referenced_message: update(message.referenced_message) }
        : message;
    }),
  };
};

const markReferenceDeleted = (message: Message, ids: Set<string>): Message => {
  return message.referenced_message && ids.has(message.referenced_message.id)
    ? { ...message, referenced_message: null }
    : message;
};

export const removeMessages = (history: History, ids: Set<string>): History => ({
  ...history,
  messages: history.messages.filter(({ id }) => !ids.has(id)).map((message) => markReferenceDeleted(message, ids)),
});
