import type { APIEmoji, GatewayDispatchPayload } from 'discord-api-types/v10';
import type {
  GuildBundle,
  RawChannel,
  RawMember,
  ReadyPayload,
  ReadySupplementalPayload,
} from '@core/gateway/normalize';
import type {
  GuildProperties,
  GuildSettings,
  MemberListGroup,
  Message,
  Presence,
  Relationship,
  ThreadMember,
  User,
} from '@core/types';

export type ReactionEmoji = Pick<APIEmoji, 'id' | 'name' | 'animated'>;

export interface ReactionPayload {
  user_id: string;
  channel_id: string;
  message_id: string;
  guild_id?: string;
  emoji: ReactionEmoji;
  type?: number;
  burst?: boolean;
  burst_colors?: string[];
}

export interface PollVotePayload {
  user_id: string;
  channel_id: string;
  message_id: string;
  guild_id?: string;
  answer_id: number;
}

export interface ChannelUnread {
  id: string;
  last_message_id?: string | null;
  last_pin_timestamp?: string | null;
}

export interface MessageAck {
  channel_id: string;
  message_id: string;
  ack_type?: number;
  manual?: boolean;
  mention_count?: number;
}

/** For an interaction this client sent, found by its nonce. */
export interface InteractionResult {
  id: string;
  nonce?: string;
}

/** A row of a member list. Headers have no member. */
export interface MemberListItem {
  member?: RawMember & { presence?: Presence };
}

/** Ranges have the first and last row. */
export type MemberListOperation =
  | { op: 'SYNC'; range: [number, number]; items: MemberListItem[] }
  | { op: 'INVALIDATE'; range: [number, number] }
  | { op: 'INSERT' | 'UPDATE'; index: number; item: MemberListItem }
  | { op: 'DELETE'; index: number };

/** Events that accounts get differently from bots, and ones that bots never get. */
export interface AccountEvents {
  READY: ReadyPayload;
  READY_SUPPLEMENTAL: ReadySupplementalPayload;
  RESUMED: unknown;

  GUILD_CREATE: GuildBundle;
  GUILD_UPDATE: GuildProperties;
  GUILD_MEMBERS_CHUNK: { guild_id: string; members: RawMember[]; presences?: Presence[] };

  GUILD_MEMBER_LIST_UPDATE: {
    guild_id: string;
    id: string;
    groups: MemberListGroup[];
    ops: MemberListOperation[];
  };

  CHANNEL_CREATE: RawChannel;
  CHANNEL_UPDATE: RawChannel;
  CHANNEL_DELETE: RawChannel;
  CHANNEL_UPDATE_PARTIAL: ChannelUnread;
  CHANNEL_SYNC: { guild_id: string; channels: RawChannel[] };
  CHANNEL_RECIPIENT_ADD: { channel_id: string; user: User };
  CHANNEL_RECIPIENT_REMOVE: { channel_id: string; user: User };
  CHANNEL_UNREAD_UPDATE: { guild_id: string; channel_unread_updates: ChannelUnread[] };
  PASSIVE_UPDATE_V2: { guild_id: string; updated_channels: ChannelUnread[] };

  THREAD_CREATE: RawChannel;
  THREAD_UPDATE: RawChannel;
  THREAD_LIST_SYNC: { guild_id: string; threads: RawChannel[] };
  THREAD_MEMBER_UPDATE: ThreadMember & { guild_id: string };

  MESSAGE_CREATE: Message;

  /** Embeds arrive as an update with little more than the ids. */
  MESSAGE_UPDATE: Partial<Message> & Pick<Message, 'id' | 'channel_id'>;

  MESSAGE_ACK: MessageAck;
  CHANNEL_PINS_ACK: { channel_id: string; timestamp: string };
  MESSAGE_REACTION_ADD: ReactionPayload;
  MESSAGE_REACTION_REMOVE: ReactionPayload;

  MESSAGE_REACTION_ADD_MANY: {
    channel_id: string;
    message_id: string;
    reactions: { users: string[]; emoji: ReactionEmoji }[];
  };

  MESSAGE_POLL_VOTE_ADD: PollVotePayload;
  MESSAGE_POLL_VOTE_REMOVE: PollVotePayload;

  INTERACTION_SUCCESS: InteractionResult;
  INTERACTION_FAILURE: InteractionResult;

  PRESENCE_UPDATE: Presence;
  RELATIONSHIP_ADD: Relationship & { user?: User };
  RELATIONSHIP_UPDATE: Partial<Relationship> & Pick<Relationship, 'id'>;
  RELATIONSHIP_REMOVE: Pick<Relationship, 'id'>;

  USER_UPDATE: User;
  USER_GUILD_SETTINGS_UPDATE: GuildSettings;
  USER_SETTINGS_PROTO_UPDATE: { settings: { type: number; proto: string }; partial?: boolean };
}

type BotEvents = {
  [Payload in GatewayDispatchPayload as `${Payload['t']}`]: Payload['d'];
};

export type GatewayEvents = Omit<BotEvents, keyof AccountEvents> & AccountEvents;
