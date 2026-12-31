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
