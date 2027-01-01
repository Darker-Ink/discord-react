export interface VoiceClientEvents {
  /** The voice channel or call that this device should be in. Null leaves. */
  VOICE_CHANNEL_SELECT: { guildId: string | null; channelId: string | null };

  /** The user muted or deafened themselves, or turned their camera on or off. */
  VOICE_SELF_UPDATE: { selfMute?: boolean; selfDeaf?: boolean; selfVideo?: boolean };
}
