import type { Message, ReactionEmoji } from '@discord-react/core';
import { canEditMessage } from '@discord-react/core';
import { getUnicodeEmojiByName } from 'discord-mana';
import { react } from '@/features/messages';
import { client } from '@/shared/lib/client';

const REACT = /^\+:(.+?): *$/;
const REPLACE = /^s\/([^/\\]*(?:\\.[^/\\]*)*)\/([^/\\]*(?:\\.[^/\\]*)*)(?:\/(g*))?$/;

const unescape = (text: string) => text.replace(/\\([*?+/])/g, '$1');

const getMessages = (channelId: string): Message[] => {
  return client.stores.messages.getState().histories[channelId]?.messages ?? [];
};

/** `+:tada:` reacts to the last message. */
const reactToLast = (channelId: string, name: string, findCustomEmoji: FindEmoji = () => undefined) => {
  const message = getMessages(channelId).findLast(({ sendState }) => !sendState);
  const surrogates = getUnicodeEmojiByName(name)?.surrogates;
  const emoji = findCustomEmoji(name) ?? (surrogates ? { id: null, name: surrogates } : undefined);

  if (!message || !emoji) {
    return false;
  }

  react(message, emoji);

  return true;
};

/** `s/tee/tea` corrects the user's last message. */
const replaceInLast = (channelId: string, [, search, replacement, flags = '']: RegExpExecArray) => {
  const userId = client.stores.currentUser.getState().user?.id;
  const message = getMessages(channelId).findLast((candidate) => canEditMessage(candidate, userId));

  if (!message) {
    return;
  }

  const [from, to] = [unescape(search), unescape(replacement)];
  const isGlobal = flags.includes('g');

  // A function, so that `$&` and the like stay as they are.
  const content = isGlobal ? message.content.replaceAll(from, () => to) : message.content.replace(from, () => to);

  if (content.trim() === '' && message.attachments.length === 0) {
    void client.messages.delete(message);
  } else if (content !== message.content) {
    client.messages.edit(message, content).catch(() => undefined);
  }
};

type FindEmoji = (name: string) => ReactionEmoji | null | undefined;

/** Runs text that does something instead of being sent. Returns whether it did. */
export const runTextCommand = (channelId: string, content: string, findCustomEmoji?: FindEmoji) => {
  const [, emojiName] = REACT.exec(content) ?? [];

  if (emojiName) {
    return reactToLast(channelId, emojiName, findCustomEmoji);
  }

  const replacement = REPLACE.exec(content);

  if (replacement) {
    replaceInLast(channelId, replacement);
  }

  return replacement !== null;
};
