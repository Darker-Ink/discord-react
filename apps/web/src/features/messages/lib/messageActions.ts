import { APIError, ErrorCode, MessageType, type Message, type ReactionEmoji } from '@discord/core';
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
import { recordEmojis } from '@/shared/lib/emojiUsage';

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

const isReacted = ({ reactions = [] }: Message, emoji: ReactionEmoji) => {
  return reactions.some(({ emoji: other, me }) => me && (emoji.id ? other.id === emoji.id : other.name === emoji.name));
};

export const toReactionEmoji = ({ id, name, surrogates, animated }: HoverBarEmoji): ReactionEmoji => ({
  id: id ?? null,
  name: surrogates ?? name,
  animated,
});

/** Only too many of them get an explanation. The others disappear again. */
const explainReactionError = (error: unknown) => {
  if (error instanceof APIError && error.code === ErrorCode.TooManyReactions) {
    void messageModals.tooManyReactions.open();
  }
};

export const react = (message: Message, emoji: ReactionEmoji) => {
  if (!isReacted(message, emoji)) {
    recordEmojis('reaction', [emoji]);
    client.messages.addReaction(message, emoji).catch(explainReactionError);
  }
};

/** For a click on a reaction that's already there. */
export const toggleReaction = (message: Message, emoji: ReactionEmoji) => {
  if (isReacted(message, emoji)) {
    client.messages.removeReaction(message, emoji).catch(explainReactionError);
  } else {
    react(message, emoji);
  }
};

export const copy = (text: string) => void navigator.clipboard.writeText(text);

/** Links to files get an address that works again. */
export const copyLink = async (url: string) => {
  copy(await client.messages.refreshAttachmentUrl(url).catch(() => url));
};
