import type { APIVoiceState } from 'discord-api-types/v10';

/** Someone in a voice channel. Their member is in the members store. */
export interface VoiceState extends Omit<APIVoiceState, 'member' | 'channel_id'> {
  channel_id: string;

  /** Unix time in seconds. */
  connected_at?: number;

  /** Whether others may see it on the profile. */
  discoverable?: boolean;
}
