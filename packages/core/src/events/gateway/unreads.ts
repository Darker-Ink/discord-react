import type { GuildSettings, SavedMessage } from '@core/types';
import type { RawMember, RawVoiceState } from '@core/gateway/normalize';
import type { ChannelLatest } from './channels';

export interface MessageAck {
  channel_id: string;
  message_id: string;
  ack_type?: number;
  manual?: boolean;
  mention_count?: number;
  flags?: number | null;
  last_viewed?: number | null;
  version?: number;
}

/** Something that isn't a channel was read, on any device. */
export interface FeatureAck {
  /** One of `ReadStateType`. */
  ack_type: number;

  /** The server or user that it belongs to. */
  resource_id: string;

  /** The newest one that was read. */
  entity_id: string;

  version?: number;
}

export interface UnreadEvents {
  MESSAGE_ACK: MessageAck;
  CHANNEL_PINS_ACK: { channel_id: string; timestamp: string };
  GUILD_FEATURE_ACK: FeatureAck;
  USER_NON_CHANNEL_ACK: FeatureAck;
  USER_GUILD_SETTINGS_UPDATE: GuildSettings;

  /** `NotificationFlags`. */
  NOTIFICATION_SETTINGS_UPDATE: { flags: number };

  /** Now and then for servers that aren't subscribed to, in place of the events of each change. */
  PASSIVE_UPDATE_V2: {
    guild_id: string;
    updated_channels: ChannelLatest[];
    updated_voice_states?: RawVoiceState[];
    updated_members?: RawMember[];

    /** User ids. */
    removed_voice_states?: string[];
  };

  /** On every device. */
  RECENT_MENTION_DELETE: { message_id: string };

  /** Also when a bookmark gets a reminder, or the other way around. */
  SAVED_MESSAGE_CREATE: SavedMessage;

  SAVED_MESSAGE_DELETE: { channel_id: string; message_id: string };
}
