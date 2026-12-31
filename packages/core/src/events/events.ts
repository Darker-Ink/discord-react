import type { ConnectionState } from '@core/gateway';
import type { Message } from '@core/types';
import type { Dispatcher } from './dispatcher';
import type { GatewayEvents } from './gatewayEvents';

/** Which part of a channel's history was loaded. */
export type HistoryPosition = 'latest' | 'before' | 'after' | 'around';

/** `invalid-token` is when Discord ended the session, like after a password change. */
export type LogoutReason = 'user' | 'invalid-token';

/** Events that don't come from the gateway. Plugins can add their own with declaration merging. */
export interface ClientEvents {
  /** The token is new or was read from storage. */
  LOGIN: { token: string };

  LOGOUT: { reason: LogoutReason };

  /** `retryAt` is when the next try is, while there's a wait. */
  CONNECTION_STATE_CHANGE: { state: ConnectionState; retryAt?: number };

  /** The user isn't in the thread anymore. */
  THREAD_LEAVE: { channelId: string };

  MESSAGES_LOAD_START: { channelId: string };
  MESSAGES_LOAD_FAILED: { channelId: string };

  /** Newest message last. */
  MESSAGES_LOADED: { channelId: string; messages: Message[]; position: HistoryPosition; isComplete: boolean };

  /** The message is shown before Discord has it, with a nonce as its id. */
  MESSAGE_SEND_START: Message;

  /** `progress` goes from 0 to 1. */
  MESSAGE_UPLOAD_PROGRESS: { channelId: string; nonce: string; progress: number };

  MESSAGE_SEND_FAILED: { channelId: string; nonce: string };
}

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
