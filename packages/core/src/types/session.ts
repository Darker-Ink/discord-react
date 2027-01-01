import type { APIConnection } from 'discord-api-types/v10';
import type { Activity, Status } from './user';

/** An account on another service, like Steam. */
/** A server that a connection gives access to, like that of a streamer the user subscribed to. */
export interface ConnectionServer {
  id: string;
  type: string;
  account: { id: string; name: string };
  guild: { id: string; name: string; icon?: string | null };
}

export interface ConnectedAccount extends Omit<APIConnection, 'integrations'> {
  /** How old the account is and the like, by names such as `created_at`. */
  metadata?: Record<string, string> | null;

  /** 1 when they're on the profile. */
  metadata_visibility?: number;

  integrations?: ConnectionServer[];
}

/** A device that the account is online on. */
export interface Session {
  /** `all` is what others see, from all sessions together. */
  session_id: string;

  status: Status;
  activities: Activity[];
  hidden_activities?: Activity[];
  active?: boolean;
  client_info: { client: string; os: string; version?: number };
}
