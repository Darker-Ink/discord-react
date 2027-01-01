import { MINUTE, type Message } from '@discord/core';
import { isSystemMessage, MessageFlags, MessageType } from 'discord-mana';

/** Messages by one author that are further apart don't share a header. */
const LONGEST_GAP = 7 * MINUTE;

const COMMANDS: number[] = [MessageType.ChatInputCommand, MessageType.ContextMenuCommand];

const hasFlag = ({ flags = 0 }: Message, flag: number) => (flags & flag) !== 0;

const hasMentions = ({ mentions, mention_roles: roles, mention_everyone: everyone }: Message) => {
  return mentions.length > 0 || roles.length > 0 || everyone;
};

/** Silent messages have an icon in the header, and pings show that a message isn't silent anymore. */
const isSilenceChange = (previous: Message, message: Message) => {
  const wasSilent = hasFlag(previous, MessageFlags.SuppressNotifications);
  const isSilent = hasFlag(message, MessageFlags.SuppressNotifications);

  return isSilent ? !wasSilent : wasSilent && hasMentions(message);
};

/** Copies of messages from a linked game don't always say that they're from it, so only two different apps count. */
const isSameApp = (previous: Message, message: Message, isLinked: boolean) => {
  const previousId = previous.application_id ?? null;
  const id = message.application_id ?? null;
  const canLackApp = isLinked || Boolean(previous.lobby_member || message.lobby_member);

  return previousId === id || (canLackApp && (previousId === null || id === null));
};

const isSameAuthor = (previous: Message, message: Message) => {
  return (
    previous.author.id === message.author.id &&
    // A webhook can post under a different name every time.
    (!message.webhook_id || previous.author.username === message.author.username)
  );
};

const isCloseTo = (previous: Message, message: Message) => {
  return Date.parse(message.timestamp) - Date.parse(previous.timestamp) < LONGEST_GAP;
};

/**
 * Whether a message gets its own avatar and name, or continues the group of the one above it. `isLinked` is for channels
 * that are connected to a game.
 */
export const startsGroup = (previous: Message, message: Message, isLinked: boolean) => {
  if (hasFlag(message, MessageFlags.HasThread) || COMMANDS.includes(message.type)) {
    return true;
  }

  if (message.type !== MessageType.Default) {
    return message.type === MessageType.Reply || !isSystemMessage(previous);
  }

  return (
    isSystemMessage(previous) ||
    !isSameAuthor(previous, message) ||
    !isSameApp(previous, message, isLinked) ||
    !isCloseTo(previous, message) ||
    hasFlag(previous, MessageFlags.Ephemeral) !== hasFlag(message, MessageFlags.Ephemeral) ||
    isSilenceChange(previous, message)
  );
};
