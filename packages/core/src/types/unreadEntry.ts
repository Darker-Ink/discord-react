import type { Message } from './message';

/** Something with new messages, posts or events, as the inbox lists it. */
export interface UnreadEntry {
  /** Of the channel, or of the server for its events. */
  id: string;

  /** Null for DMs. */
  guildId: string | null;

  /** What's in it. Messages of age-restricted channels aren't shown. */
  type: 'messages' | 'posts' | 'events' | 'restricted';

  /** One of `UnreadRank`. */
  rank: number;

  /** Its place in the list, to put it back there. */
  position: number;

  /** What's new is between these two. It stays like this until the list is opened again. */
  lastReadId: string;

  latestId: string;
  mentionCount: number;

  /** None of the counted messages mention the user. */
  isLowImportance: boolean;

  /** Oldest first. Only for `messages`. */
  messages: Message[];

  /** False until it's the turn of this one, because its messages are loaded when the user scrolls there. */
  isShown: boolean;

  isLoaded: boolean;
  hasFailed: boolean;
  isCollapsed: boolean;

  /** It was marked as read, and goes away once it isn't on the screen anymore. */
  isRead: boolean;
}
