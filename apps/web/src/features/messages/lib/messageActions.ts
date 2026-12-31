import type { Message, ReactionEmoji } from '@discord-react/core';
import type { HoverBarEmoji } from 'discord-mana';
import { startReply } from '@/features/composer';
import { openDeleteMessage, openPinMessage, openRemoveEmbeds, openUnpinMessage } from '@/features/message-modals';
import { client } from '@/shared/lib/client';
import { recordEmoji } from '@/shared/lib/emojiUsage';

/** Holding shift skips the question, or does a different version of something. */
type ShiftEvent = Pick<MouseEvent, 'shiftKey'>;

const isOwn = ({ author }: Message) => author.id === client.stores.currentUser.getState().user?.id;

export const reply = (message: Message, { shiftKey }: ShiftEvent) => {
  startReply(message.channel_id, { messageId: message.id, mention: !shiftKey && !isOwn(message) });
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

export const togglePin = (message: Message, { shiftKey }: ShiftEvent) => {
  if (shiftKey) {
    void (message.pinned ? client.messages.unpin(message) : client.messages.pin(message));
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

export const react = (message: Message, emoji: ReactionEmoji) => {
  recordEmoji(emoji);

  if (!isReacted(message, emoji)) {
    void client.messages.addReaction(message, emoji);
  }
};

/** For a click on a reaction that's already there. */
export const toggleReaction = (message: Message, emoji: ReactionEmoji) => {
  if (isReacted(message, emoji)) {
    void client.messages.removeReaction(message, emoji);
  } else {
    react(message, emoji);
  }
};

export const copy = (text: string) => void navigator.clipboard.writeText(text);
