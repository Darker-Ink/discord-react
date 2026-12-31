import type { APIConnection } from 'discord-api-types/v10';
import type { Activity, Status } from './user';

/** An account on another service, like Steam. */
export type ConnectedAccount = APIConnection;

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
