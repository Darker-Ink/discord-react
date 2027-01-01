export interface ActivityParticipant {
  user_id: string;
  session_id: string;
  nonce?: string | null;
}

/** An app that people use together in a channel. */
export interface ActivityInstance {
  application_id: string;

  /** Other than `instance_id`, this one also has the channel in it. */
  composite_instance_id: string;

  instance_id: string;
  launch_id: string;
  location: { id: string; kind: 'gc' | 'pc'; channel_id: string; guild_id?: string | null };

  /** Empty when everyone left, which ends it. */
  participants: ActivityParticipant[];
}
