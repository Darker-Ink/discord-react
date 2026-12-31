import type { GuildSettings } from '@core/types';
import type { RawMember, RawVoiceState } from '@core/gateway/normalize';
import type { ChannelUnread } from './channels';

export interface MessageAck {
  channel_id: string;
  message_id: string;
  ack_type?: number;
  manual?: boolean;
  mention_count?: number;
}

export interface UnreadEvents {
  MESSAGE_ACK: MessageAck;
  CHANNEL_PINS_ACK: { channel_id: string; timestamp: string };
  USER_GUILD_SETTINGS_UPDATE: GuildSettings;

  /** Now and then for servers that aren't subscribed to, in place of the events of each change. */
  PASSIVE_UPDATE_V2: {
    guild_id: string;
    updated_channels: ChannelUnread[];
    updated_voice_states?: RawVoiceState[];
    updated_members?: RawMember[];

    /** User ids. */
    removed_voice_states?: string[];
  };
}
