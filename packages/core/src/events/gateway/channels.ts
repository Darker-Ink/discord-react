import type { RawChannel } from '@core/gateway/normalize';
import type { Message, User } from '@core/types';

export interface ChannelLatest {
  id: string;
  last_message_id?: string | null;
  last_pin_timestamp?: string | null;
}

export interface ChannelEvents {
  CHANNEL_CREATE: RawChannel;
  CHANNEL_UPDATE: RawChannel;
  CHANNEL_DELETE: RawChannel;
  CHANNEL_UPDATE_PARTIAL: ChannelLatest;
  CHANNEL_SYNC: { guild_id: string; channels: RawChannel[]; integrity_check?: boolean };
  CHANNEL_RECIPIENT_ADD: { channel_id: string; user: User; nick?: string };
  CHANNEL_RECIPIENT_REMOVE: { channel_id: string; user: User };

  /** What was asked for with `RequestLastMessages`. */
  LAST_MESSAGES: { guild_id: string; messages: Message[] };

  CHANNEL_UNREAD_UPDATE: { guild_id: string; channel_unread_updates: ChannelLatest[] };
}
