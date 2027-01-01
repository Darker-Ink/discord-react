import type { Message } from '@core/types';

/** Discord doesn't send who someone is in the linked game with every copy of a message, and that isn't a change. */
export const keepLobbyMember = (message: Message, known: Message | undefined): Message => {
  return known?.lobby_member && !message.lobby_member ? { ...message, lobby_member: known.lobby_member } : message;
};
