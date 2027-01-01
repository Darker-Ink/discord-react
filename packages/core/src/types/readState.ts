/** As the gateway sends it. For anything else than channels, the last two are used in place of the ones of messages. */
export interface GatewayReadState {
  id: string;

  /** One of `ReadStateType`. */
  read_state_type?: number;

  last_message_id?: string | number | null;
  mention_count?: number;
  last_pin_timestamp?: string | null;
  flags?: number;
  last_viewed?: number | null;
  last_acked_id?: string | null;
  badge_count?: number;
}

/** What's new in a channel, and how much of it the user has read. */
export interface ReadState {
  /** The newest message, or the newest post in a forum. */
  latestId: string | null;

  /** When the newest pinned message was pinned. */
  latestPin: string | null;

  /** Everything up to here is read. Null when nobody knows, see `getLastReadId` of the unread reader. */
  lastReadId: string | null;

  lastReadPin: string | null;

  mentionCount: number;

  /** New messages of others, of the ones that are loaded. */
  unreadCount: number;

  /** There are more than `unreadCount`. */
  isEstimated: boolean;

  /** The line for new messages goes after this one. It stays while the user reads them, until they leave the channel. */
  markerId: string | null;

  /** The line moves to the next message that arrives, because the user looked away after reading everything. */
  isMarkerOld: boolean;

  /** `ReadStateFlags`. Null until Discord has some. */
  flags: number | null;

  /** In days, see `getDaysSinceEpoch`. */
  lastViewed: number | null;

  /** What `lastReadId` was when the user opened the channel. Posts after it keep looking new until they leave. */
  lastReadIdOnOpen: string | null;

  /** Discord has a read state for it, so the user opened it before. */
  isSaved: boolean;
}

/** What the lists show for a channel. */
export interface ChannelUnread {
  /** There's something to read, even if it's only shown quietly. */
  hasNewMessages: boolean;

  /** It's shown in white. */
  isUnread: boolean;

  /** It counts for the dot of its server: it isn't muted, and the user picked the channel. */
  isUnreadInGuild: boolean;

  mentionCount: number;

  /** None of the counted messages mention the user. */
  isLowImportance: boolean;
}

/** For things that aren't messages, like a server's events. */
export interface FeatureReadState {
  /** The newest one. Null when there are none, or nobody knows. */
  latestId: string | null;

  lastReadId: string | null;
  badgeCount: number;
}
