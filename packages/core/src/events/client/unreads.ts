import type { RawChannel } from '@core/gateway/normalize';
import type { ArchivedThreadList } from '@core/stores/archivedThreads';
import type { RecentMentionsState } from '@core/stores/recentMentions';
import type { UnreadInboxState } from '@core/stores/unreadInbox';
import type { BookmarkPage } from '@core/stores/savedMessages';
import type { AppNotification, Message, SavedMessage, ThreadMember } from '@core/types';

export interface ChannelRead {
  channelId: string;
  messageId: string;

  /** When the user looked at the channel, see `getDaysSinceEpoch`. */
  lastViewed?: number;

  /** They only saw the messages, so the line for new ones stays until they leave. */
  keepsMarker?: boolean;
}

export interface ThreadsLoaded {
  guildId: string;
  threads: RawChannel[];

  /** The user's own, for the threads that they're in. */
  members?: ThreadMember[];
}

type PreviewedMessages = Record<string, Message | null>;

export interface UnreadClientEvents {
  /** Something the user should hear about now, already checked against their settings on Discord. */
  NOTIFICATION: AppNotification;

  /** The user has seen what's in the channel, so its notifications can go. */
  NOTIFICATIONS_DISMISS: { channelId: string };

  /** It's time for what the user wanted to be reminded of. */
  REMINDER_DUE: SavedMessage;

  /** All reminders, and the ids of the messages that are bookmarked. */
  SAVED_MESSAGES_LOADED: { reminders: SavedMessage[]; bookmark_ids: string[] };

  BOOKMARKS_CHANGE: { change: Partial<BookmarkPage>; loaded?: SavedMessage[] };

  /** With `replaces`, the ones from before are gone. */
  MENTIONS_CHANGE: { change: Partial<Omit<RecentMentionsState, 'messages'>>; messages?: Message[]; replaces?: boolean };

  /** What's new in the inbox. Without entries it isn't open. */
  UNREAD_INBOX_CHANGE: Partial<UnreadInboxState>;

  /** The user looks at the app. Report it, or everything counts as unseen. */
  WINDOW_FOCUS_CHANGE: { isFocused: boolean };

  /** The messages of a channel are on the screen now, or not anymore. */
  CHANNEL_OPEN: { channelId: string };

  CHANNEL_CLOSE: { channelId: string };

  /** Something lies over the messages of an open channel, like a call in full size. */
  CHANNEL_COVER_CHANGE: { channelId: string; isCovered: boolean };

  /** Read up to these messages, in this client. For other clients it's `MESSAGE_ACK`. */
  CHANNELS_READ: { reads: ChannelRead[] };

  /** Discord doesn't have to keep these anymore. */
  READ_STATES_DELETE: { channelIds: string[] };

  /** Threads that were searched for. They aren't always active. */
  THREADS_LOADED: ThreadsLoaded;

  /** The first messages of posts and the newest ones of channels, by channel id. Null when there's none. */
  MESSAGE_PREVIEWS_LOADED: { first?: PreviewedMessages; latest?: PreviewedMessages };

  /** How far archived threads are loaded, by `getArchivedListKey`. */
  ARCHIVED_THREADS_CHANGE: { key: string; channelId: string; change: Partial<Omit<ArchivedThreadList, 'channelId'>> };

  /** Sorts the posts of a forum again. */
  FORUM_REFRESH: { forumId: string };

  /** The user joined or left, before Discord says so. */
  THREAD_MEMBERSHIP_CHANGE: { threadId: string; member: ThreadMember | undefined };
}
