export const ReadStateType = {
  Channel: 0,
  GuildEvent: 1,
  NotificationCenter: 2,
  GuildHome: 3,
  GuildOnboardingQuestion: 4,
  MessageRequests: 5,
} as const;

/** As the gateway sends it. */
export interface GatewayReadState {
  id: string;
  read_state_type?: number;
  last_message_id?: string | number | null;
  mention_count?: number;
  last_pin_timestamp?: string | null;
  flags?: number;
  last_viewed?: number | null;
}
