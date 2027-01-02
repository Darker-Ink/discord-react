import {
  APIError,
  ErrorCode,
  hasNitroFeature,
  MessageType,
  type Message,
  type ReactionEmoji,
  type ReactionOptions,
} from '@discord/core';
import type { HoverBarEmoji } from 'discord-mana';
import { startReply } from '@/features/composer';
import {
  messageModals,
  openDeleteMessage,
  openPinMessage,
  openRemoveEmbeds,
  openUnpinMessage,
  pinOrExplain,
  unpinOrExplain,
} from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { shakeApp } from '@/shared/lib/shakeApp';
import { recordEmojis } from '@/shared/lib/emojiUsage';
import { getEmojiColors } from './getEmojiColors';

/** Holding shift skips the question, or does a different version of something. */
type ShiftEvent = Pick<MouseEvent, 'shiftKey'>;

const isOwn = ({ author }: Message) => author.id === client.stores.currentUser.getState().user?.id;

export const reply = (message: Message, { shiftKey }: ShiftEvent) => {
  startReply(message.channel_id, { messageId: message.id, mention: !shiftKey && !isOwn(message) });
};

const isCommand = ({ type }: Message) => {
  return type === MessageType.ChatInputCommand || type === MessageType.ContextMenuCommand;
};

/** For messages and commands that couldn't be sent. */
export const retry = (message: Message) => {
  void (isCommand(message) ? client.commands.retry(message) : client.messages.retry(message));
};

export const remove = (message: Message, { shiftKey }: ShiftEvent) => {
  if (message.sendState) {
    client.messages.discard(message);
  } else if (shiftKey) {
    void client.messages.delete(message);
  } else {
    void openDeleteMessage(message);
  }
};

const pinWithoutAsking = (message: Message) => {
  const channel = client.stores.channels.getState().channels[message.channel_id];

  return channel && pinOrExplain(message, channel);
};

export const togglePin = (message: Message, { shiftKey }: ShiftEvent) => {
  if (shiftKey) {
    void (message.pinned ? unpinOrExplain(message) : pinWithoutAsking(message));
  } else if (message.pinned) {
    void openUnpinMessage(message);
  } else {
    void openPinMessage(message);
  }
};

export const suppressEmbeds = (message: Message, { shiftKey }: ShiftEvent) => {
  if (shiftKey) {
    void client.messages.suppressEmbeds(message);
  } else {
    void openRemoveEmbeds(message);
  }
};

const isReacted = ({ reactions = [] }: Message, emoji: ReactionEmoji, isBurst = false) => {
  const reaction = reactions.find(({ emoji: other }) => {
    return emoji.id ? other.id === emoji.id : !other.id && other.name === emoji.name;
  });

  return Boolean(isBurst ? reaction?.me_burst : reaction?.me);
};

export const toReactionEmoji = ({ id, name, surrogates, animated }: HoverBarEmoji): ReactionEmoji => ({
  id: id ?? null,
  name: surrogates ?? name,
  animated,
});

/** Only too many of them get an explanation. The others disappear again. */
const explainReactionError = (error: unknown) => {
  const code = error instanceof APIError ? error.code : undefined;

  if (code === ErrorCode.TooManyReactions) {
    void messageModals.tooManyReactions.open();
  } else if (code === ErrorCode.ReactionBlocked) {
    shakeApp();
  }
};

export const react = async (message: Message, emoji: ReactionEmoji, options: ReactionOptions = {}) => {
  if (isReacted(message, emoji, options.isBurst)) {
    return;
  }

  // A normal and a super reaction with the same emoji don't go together.
  if (isReacted(message, emoji, !options.isBurst)) {
    void messageModals.alreadyReacted.open();

    return;
  }

  recordEmojis('reaction', [emoji]);

  const colors = options.isBurst ? await getEmojiColors(emoji) : undefined;

  client.messages.addReaction(message, emoji, { ...options, colors }).catch(explainReactionError);
};

/** For a click on a reaction that's already there. */
export const toggleReaction = (message: Message, emoji: ReactionEmoji, options: ReactionOptions = {}) => {
  // Without Nitro, other people's super reactions can only be looked at.
  if (options.isBurst && !hasNitroFeature(client.stores.currentUser.getState().user, 'superReactions')) {
    return;
  }

  if (isReacted(message, emoji, options.isBurst)) {
    client.messages.removeReaction(message, emoji, options).catch(explainReactionError);
  } else {
    void react(message, emoji, options);
  }
};

export const copy = (text: string) => void navigator.clipboard.writeText(text);

/** Links to files get an address that works again. */
export const copyLink = async (url: string) => {
  copy(await client.messages.refreshAttachmentUrl(url).catch(() => url));
};
