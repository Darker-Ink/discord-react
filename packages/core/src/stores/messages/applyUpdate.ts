import type { MessageEvents } from '@core/events';
import type { Message } from '@core/types';
import { keepLobbyMember } from './keepLobbyMember';
import { keepVotes } from './polls';

/** Merges what changed. Edits have the whole message, but things like embeds can come with little more than the ids. */
export const applyUpdate = (message: Message, update: MessageEvents['MESSAGE_UPDATE']): Message => {
  const given = Object.fromEntries(Object.entries(update).filter(([, value]) => value !== undefined));
  const next: Message = { ...message, ...given };

  if (!update.edited_timestamp && !update.content) {
    next.content = message.content;
  }

  // Not in every update, and that doesn't mean it's gone.
  next.referenced_message = update.referenced_message ?? message.referenced_message;

  // Reactions in here don't say which ones are the user's.
  next.reactions = message.reactions;

  return keepVotes(keepLobbyMember(next, message), message);
};
