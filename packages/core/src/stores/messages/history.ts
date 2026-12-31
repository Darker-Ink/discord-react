import type { ClientEvents, HistoryPosition } from '@core/events';
import { compareSnowflakes, isNewer } from '@core/lib';
import type { Message } from '@core/types';

/** The most messages that are shown before some at the far end are taken out. */
const MAX_SHOWN = 150;

/** What's left of them after that. It's more than a screen, so nothing in view disappears. */
const SHOWN_AFTER_TRIM = 100;

/** The most that are kept on each side of what's shown. */
const MAX_CACHED = 150;

const MAX_EPHEMERAL = 50;

/** How many are put back at once. As many as a request gives. */
const PAGE_SIZE = 50;

/** The part of a channel's messages that's loaded, without gaps. */
export interface History {
  /** The ones to show, oldest first. Ones that are still sending are at the end. */
  messages: Message[];

  /** Right before the ones that are shown. They were taken out to keep the list short. */
  older: Message[];

  /** Right after the ones that are shown. */
  newer: Message[];

  hasMoreBefore: boolean;
  hasMoreAfter: boolean;

  /** Whether the channel's first message is loaded, shown or not. */
  isStartLoaded: boolean;

  /** Whether the newest message is loaded, shown or not. */
  isEndLoaded: boolean;

  isLoading: boolean;
  hasFailed: boolean;

  /** False before the first load, and after a disconnect that could have missed messages. */
  isLoaded: boolean;

  /** Only this client has these, so they're put back after every load. */
  ephemeral: Message[];

  /** Came in during a load. The answer may have been made just before them. */
  arrived: Message[];

  /** Whether the user is looking at the newest messages. Otherwise new ones must not push out what's in view. */
  isAtBottom: boolean;
}

export const EMPTY_HISTORY: History = {
  messages: [],
  older: [],
  newer: [],
  hasMoreBefore: true,
  hasMoreAfter: false,
  isStartLoaded: false,
  isEndLoaded: true,
  isLoading: false,
  hasFailed: false,
  isLoaded: false,
  ephemeral: [],
  arrived: [],
  isAtBottom: true,
};

const isUnsent = ({ sendState }: Message) => sendState !== undefined;

const isSent = (message: Message) => !isUnsent(message);

const sortById = (messages: Message[]) => messages.sort((a, b) => compareSnowflakes(a.id, b.id));

/** Sorts, and keeps the last of messages with the same id. */
const merge = (...parts: Message[][]) => {
  return sortById([...new Map(parts.flat().map((message) => [message.id, message])).values()]);
};

/** Puts messages that were sent and ones that weren't back together. Also says whether there's more to show. */
const arrange = (history: History, sent: Message[]): History => ({
  ...history,
  messages: [...sent, ...history.messages.filter(isUnsent)],
  hasMoreBefore: history.older.length > 0 || !history.isStartLoaded,
  hasMoreAfter: history.newer.length > 0 || !history.isEndLoaded,
});

/** Takes out the oldest that are shown. */
const trimStart = (history: History, sent: Message[]): History => {
  if (sent.length <= MAX_SHOWN) {
    return arrange(history, sent);
  }

  const older = [...history.older, ...sent.slice(0, -SHOWN_AFTER_TRIM)];

  return arrange(
    {
      ...history,
      older: older.slice(-MAX_CACHED),
      isStartLoaded: history.isStartLoaded && older.length <= MAX_CACHED,
    },
    sent.slice(-SHOWN_AFTER_TRIM),
  );
};

/** Takes out the newest that are shown. */
const trimEnd = (history: History, sent: Message[]): History => {
  if (sent.length <= MAX_SHOWN) {
    return arrange(history, sent);
  }

  const newer = [...sent.slice(SHOWN_AFTER_TRIM), ...history.newer];

  return arrange(
    {
      ...history,
      newer: newer.slice(0, MAX_CACHED),
      isEndLoaded: history.isEndLoaded && newer.length <= MAX_CACHED,
    },
    sent.slice(0, SHOWN_AFTER_TRIM),
  );
};

const isInRange = (history: History, sent: Message[], { id }: Message) => {
  const { older, newer, isStartLoaded, isEndLoaded } = history;
  const isAfterStart = (isStartLoaded && older.length === 0) || isNewer(id, sent.at(0)?.id);
  const isBeforeEnd = (isEndLoaded && newer.length === 0) || !isNewer(id, sent.at(-1)?.id);

  return isAfterStart && isBeforeEnd;
};

/** What the server's answer doesn't have: messages only this client sees, and ones that came during the request. */
const withLocal = (history: History, sent: Message[]) => {
  const local = [...history.ephemeral, ...(history.isEndLoaded ? history.arrived : [])];
  const missing = local.filter((message) => isInRange(history, sent, message));

  // The answer comes last, so that it wins over an older copy.
  return missing.length > 0 ? merge(missing, sent) : sent;
};

type Loaded = Omit<ClientEvents['MESSAGES_LOADED'], 'channelId'>;

const addPage = (history: History, { messages, position, hasMoreBefore, hasMoreAfter }: Loaded): History => {
  const sent = history.messages.filter(isSent);

  if (position === 'before') {
    const extended = { ...history, older: [], isStartLoaded: !hasMoreBefore };

    return trimEnd(extended, withLocal(extended, merge(messages, sent)));
  }

  if (position === 'after') {
    const extended = { ...history, newer: [], isEndLoaded: !hasMoreAfter };

    return trimStart(extended, withLocal(extended, merge(sent, messages)));
  }

  const replaced = { ...history, older: [], newer: [], isStartLoaded: !hasMoreBefore, isEndLoaded: !hasMoreAfter };

  return arrange(replaced, withLocal(replaced, messages));
};

export const addLoaded = (history: History, loaded: Loaded): History => ({
  ...addPage(history, loaded),
  isLoading: false,
  hasFailed: false,
  isLoaded: true,
  arrived: [],
});

/** Shows messages that are already here. Undefined when they have to be requested. */
export const showLoaded = (history: History, position: HistoryPosition, messageId?: string): History | undefined => {
  const { older, newer, isLoaded, isStartLoaded, isEndLoaded } = history;

  if (!isLoaded) {
    return undefined;
  }

  const sent = history.messages.filter(isSent);

  /** Shows a part of everything that's loaded. */
  const showPart = (start: number) => {
    const all = [...older, ...sent, ...newer];
    const from = Math.max(0, Math.min(start, all.length - PAGE_SIZE));
    const next = { ...history, older: all.slice(0, from), newer: all.slice(from + PAGE_SIZE) };

    return arrange(next, all.slice(from, from + PAGE_SIZE));
  };

  switch (position) {
    case 'latest':
      if (!isEndLoaded) {
        return undefined;
      }

      return newer.length > 0 ? showPart(Infinity) : history;

    case 'before':
      return older.length > 0 && messageId === sent.at(0)?.id
        ? trimEnd({ ...history, older: older.slice(0, -PAGE_SIZE) }, [...older.slice(-PAGE_SIZE), ...sent])
        : undefined;

    case 'after':
      return newer.length > 0 && messageId === sent.at(-1)?.id
        ? trimStart({ ...history, newer: newer.slice(PAGE_SIZE) }, [...sent, ...newer.slice(0, PAGE_SIZE)])
        : undefined;

    case 'around': {
      if (!messageId || sent.some(({ id }) => id === messageId)) {
        return history;
      }

      const all = [...older, ...sent, ...newer];
      const index = all.findIndex(({ id }) => !isNewer(messageId, id));

      // It could be deleted. What's next to it is shown then.
      if ((index === -1 && !isEndLoaded) || (index === 0 && all[0].id !== messageId && !isStartLoaded)) {
        return undefined;
      }

      return showPart(index === -1 ? Infinity : index - PAGE_SIZE / 2);
    }
  }
};

/** Everyone sees nonces, so the author has to be the same too. Answers of apps have who used the command. */
const isSentCopy = (sent: Message) => (message: Message) => {
  const senderIds = [sent.author.id, sent.interaction_metadata?.user.id];

  return (
    isUnsent(message) &&
    sent.nonce !== undefined &&
    String(message.nonce) === String(sent.nonce) &&
    senderIds.includes(message.author.id)
  );
};

/** Newer ones than all others are the usual case, so it looks from the end. */
const insertById = (messages: Message[], message: Message) => {
  const index = messages.findLastIndex(({ id }) => !isNewer(id, message.id));

  return messages[index]?.id === message.id ? messages.with(index, message) : messages.toSpliced(index + 1, 0, message);
};

export const addUnsent = (history: History, message: Message): History => ({
  ...history,
  messages: [...history.messages.filter(({ id }) => id !== message.id), message],
});

export const addEphemeral = (history: History, message: Message): History => ({
  ...history,
  ephemeral: insertById(history.ephemeral, message).slice(-MAX_EPHEMERAL),
});

/** For a message that was just sent, by anyone. */
export const addNew = (history: History, message: Message): History => {
  const isCopy = isSentCopy(message);

  const others = history.messages.some(isCopy)
    ? { ...history, messages: history.messages.filter((other) => !isCopy(other)) }
    : history;

  if (!others.isLoaded || !others.isEndLoaded) {
    // It loads with the rest when the user scrolls down, unless it's just too new for the answer that's on its way.
    return others.isLoading ? { ...others, arrived: insertById(others.arrived, message) } : others;
  }

  const sent = others.messages.filter(isSent);

  if (others.newer.length > 0) {
    const newer = insertById(others.newer, message);

    return { ...others, newer: newer.slice(0, MAX_CACHED), isEndLoaded: newer.length <= MAX_CACHED };
  }

  // Older ones come again after a reconnect.
  if (!others.isStartLoaded && sent.length > 0 && isNewer(sent[0].id, message.id)) {
    return others;
  }

  const next = insertById(sent, message);

  return others.isAtBottom ? trimStart(others, next) : trimEnd(others, next);
};

const LISTS = ['messages', 'older', 'newer', 'ephemeral', 'arrived'] as const;

export const findMessage = (history: History | undefined, id: string) => {
  for (const list of LISTS) {
    const message = history?.[list].find((other) => other.id === id);

    if (message) {
      return message;
    }
  }

  return undefined;
};

/** Changes every message in the history that `matches`, wherever it is. */
const updateWhere = (
  history: History,
  matches: (message: Message) => boolean,
  update: (message: Message) => Message,
): History => {
  let next = history;

  for (const list of LISTS) {
    const messages = history[list];

    if (messages.some(matches)) {
      const updated = messages.map((message) => (matches(message) ? update(message) : message));

      if (updated.some((message, index) => message !== messages[index])) {
        next = { ...next, [list]: updated };
      }
    }
  }

  return next;
};

export const updateMessage = (history: History, id: string, update: (message: Message) => Message): History => {
  return updateWhere(history, (message) => message.id === id, update);
};

/** Replies show the message they're for, so they change with it. */
export const updateReferences = (history: History, id: string, update: (message: Message) => Message): History => {
  return updateWhere(
    history,
    (message) => message.referenced_message?.id === id,
    (message) => ({ ...message, referenced_message: update(message.referenced_message!) }),
  );
};

export const removeMessages = (history: History, ids: Set<string>): History => {
  let next = history;

  for (const list of LISTS) {
    if (history[list].some(({ id }) => ids.has(id))) {
      next = { ...next, [list]: history[list].filter(({ id }) => !ids.has(id)) };
    }
  }

  return updateWhere(
    next,
    ({ referenced_message: reference }) => reference != null && ids.has(reference.id),
    (message) => ({ ...message, referenced_message: null }),
  );
};
