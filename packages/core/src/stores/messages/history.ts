import type { ClientEvents, HistoryPosition } from '@core/events';
import { compareSnowflakes, isNewer } from '@core/lib';
import type { Message } from '@core/types';
import { keepLobbyMember } from './keepLobbyMember';

/** The most messages that new ones are added to. */
const MAX_SHOWN = 150;

/** What's left of them when the user is at the newest ones. It's more than a screen, so nothing in view disappears. */
const SHOWN_AFTER_TRIM = 100;

/** The most that are kept on each side of what's shown. */
const MAX_CACHED = 150;

const MAX_EPHEMERAL = 50;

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
  isAtBottom: false,
};

const isUnsent = ({ sendState }: Message) => sendState !== undefined;

const isSent = (message: Message) => !isUnsent(message);

const sortById = (messages: Message[]) => messages.sort((a, b) => compareSnowflakes(a.id, b.id));

/** Sorts, and keeps the last of messages with the same id. */
const merge = (...parts: Message[][]) => {
  return sortById([...new Map(parts.flat().map((message) => [message.id, message])).values()]);
};

/** Newer ones than all others are the usual case, so it looks from the end. */
const insertById = (messages: Message[], message: Message) => {
  const index = messages.findLastIndex(({ id }) => !isNewer(id, message.id));

  const known = messages[index];

  return known?.id === message.id
    ? messages.with(index, keepLobbyMember(message, known))
    : messages.toSpliced(index + 1, 0, message);
};

/** What failed stays where it was written. Ones that are on their way are always the newest. */
const addBack = (messages: Message[], unsent: Message) => {
  return unsent.sendState === 'failed' ? insertById(messages, unsent) : [...messages, unsent];
};

/** Puts messages that were sent and ones that weren't back together. Also says whether there's more to show. */
const arrange = (history: History, sent: Message[]): History => ({
  ...history,
  messages: history.messages.filter(isUnsent).reduce(addBack, sent),
  hasMoreBefore: history.older.length > 0 || !history.isStartLoaded,
  hasMoreAfter: history.newer.length > 0 || !history.isEndLoaded,
});

/** Keeps a part of what's shown, and puts the rest where it's easy to get back from. */
const keepPart = (history: History, sent: Message[], start: number, end = sent.length): History => {
  const older = [...history.older, ...sent.slice(0, start)];
  const newer = [...sent.slice(end), ...history.newer];

  return arrange(
    {
      ...history,
      older: older.slice(-MAX_CACHED),
      newer: newer.slice(0, MAX_CACHED),
      isStartLoaded: history.isStartLoaded && older.length <= MAX_CACHED,
      isEndLoaded: history.isEndLoaded && newer.length <= MAX_CACHED,
    },
    sent.slice(start, end),
  );
};

/** Takes out the ones before `firstId` and after `lastId`. */
export const trim = (history: History, firstId?: string, lastId?: string): History => {
  const sent = history.messages.filter(isSent);

  const start = Math.max(
    0,
    sent.findIndex(({ id }) => id === firstId),
  );

  const last = sent.findIndex(({ id }) => id === lastId);
  const end = last === -1 ? sent.length : last + 1;

  return start === 0 && end === sent.length ? history : keepPart(history, sent, start, end);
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

    return arrange(extended, withLocal(extended, merge(messages, sent)));
  }

  if (position === 'after') {
    const extended = { ...history, newer: [], isEndLoaded: !hasMoreAfter };

    return arrange(extended, withLocal(extended, merge(sent, messages)));
  }

  const replaced = { ...history, older: [], newer: [], isStartLoaded: !hasMoreBefore, isEndLoaded: !hasMoreAfter };

  return arrange(replaced, withLocal(replaced, messages));
};

export const addLoaded = (history: History, loaded: Loaded): History => ({
  ...addPage(history, {
    ...loaded,
    messages: loaded.messages.map((message) => keepLobbyMember(message, findMessage(history, message.id))),
  }),
  isLoading: false,
  hasFailed: false,
  isLoaded: true,
  arrived: [],
});

/** Shows messages that are already here, `limit` at once. Undefined when they have to be requested. */
export const showLoaded = (
  history: History,
  position: HistoryPosition,
  limit: number,
  messageId?: string,
): History | undefined => {
  const { older, newer, isLoaded, isStartLoaded, isEndLoaded } = history;

  if (!isLoaded) {
    return undefined;
  }

  const sent = history.messages.filter(isSent);

  /** Shows a part of everything that's loaded. */
  const showPart = (start: number) => {
    const all = [...older, ...sent, ...newer];
    const from = Math.max(0, Math.min(start, all.length - limit));
    const next = { ...history, older: all.slice(0, from), newer: all.slice(from + limit) };

    return arrange(next, all.slice(from, from + limit));
  };

  switch (position) {
    case 'latest':
      if (!isEndLoaded) {
        return undefined;
      }

      return newer.length > 0 ? showPart(Infinity) : history;

    case 'before':
      return older.length > 0 && messageId === sent.at(0)?.id
        ? arrange({ ...history, older: older.slice(0, -limit) }, [...older.slice(-limit), ...sent])
        : undefined;

    case 'after':
      return newer.length > 0 && messageId === sent.at(-1)?.id
        ? arrange({ ...history, newer: newer.slice(limit) }, [...sent, ...newer.slice(0, limit)])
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

      return showPart(index === -1 ? Infinity : index - Math.floor(limit / 2));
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

export const addUnsent = (history: History, message: Message): History => ({
  ...history,
  messages: [...history.messages.filter(({ id }) => id !== message.id), message],
});

export const addEphemeral = (history: History, message: Message): History => ({
  ...history,
  ephemeral: insertById(history.ephemeral, message).slice(-MAX_EPHEMERAL),
});

/** For a message that was just sent, by anyone. */
export const addNew = (history: History, sentMessage: Message): History => {
  const isCopy = isSentCopy(sentMessage);
  const copy = history.messages.find(isCopy);

  const withoutCopy = copy ? { ...history, messages: history.messages.filter((other) => !isCopy(other)) } : history;

  // Discord doesn't send this again.
  const message = copy?.usedCommand ? { ...sentMessage, usedCommand: copy.usedCommand } : sentMessage;

  // It can be too new for the answer that's on its way.
  const others = withoutCopy.isLoading
    ? { ...withoutCopy, arrived: insertById(withoutCopy.arrived, message) }
    : withoutCopy;

  // It loads with the rest when the user scrolls down.
  if (!others.isLoaded || !others.isEndLoaded) {
    return others;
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

  if (next.length <= MAX_SHOWN) {
    return arrange(others, next);
  }

  // Further up, the new one waits, so that nothing in view has to make place for it.
  return others.isAtBottom
    ? keepPart(others, next, next.length - SHOWN_AFTER_TRIM)
    : keepPart(others, next, 0, Math.max(MAX_SHOWN, sent.length));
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
