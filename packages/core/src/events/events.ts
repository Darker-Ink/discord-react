import type { ConnectionState } from '@core/gateway';
import type { BlockedByAutomod, Message, SendError, Profile, ProfileMetadata } from '@core/types';
import type { SettingsClientEvents } from './client/settings';
import type { Dispatcher } from './dispatcher';
import type { GatewayEvents } from './gatewayEvents';

/** Which part of a channel's history was loaded. */
export type HistoryPosition = 'latest' | 'before' | 'after' | 'around';

/** `invalid-token` is when Discord ended the session, like after a password change. */
export type LogoutReason = 'user' | 'invalid-token';

/** Events that don't come from the gateway. Plugins can add their own with declaration merging. */
export interface ClientEvents extends SettingsClientEvents {
  /** The token is new or was read from storage. */
  LOGIN: { token: string };

  LOGOUT: { reason: LogoutReason };

  /** `retryAt` is when the next try is, while there's a wait. */
  CONNECTION_STATE_CHANGE: { state: ConnectionState; retryAt?: number };

  /** Shows a server the way someone with only these roles sees it. Null goes back to the user's own. */
  VIEWED_ROLES_CHANGE: { guildId: string; roleIds: string[] | null };

  /** When the user was last here. Null when they're back. */
  IDLE_CHANGE: { idleSince: number | null };

  AFK_CHANGE: { isAfk: boolean };

  /** Without a server when it wasn't opened in one. */
  PROFILE_LOADED: { userId: string; guildId: string | null; profile: Profile };

  /** `status` is 0 when Discord couldn't be reached. */
  PROFILE_LOAD_FAILED: { userId: string; guildId: string | null; status: number };

  /** The user changed their own profile, or how it is in one server. */
  PROFILE_UPDATED: { userId: string; guildId: string | null; metadata: ProfileMetadata };

  /** The user isn't in the thread anymore. */
  THREAD_LEAVE: { channelId: string };

  /** The voice channel or call that this device should be in. Null leaves. */
  VOICE_CHANNEL_SELECT: { guildId: string | null; channelId: string | null };

  /** The user muted or deafened themselves, or turned their camera on or off. */
  VOICE_SELF_UPDATE: { selfMute?: boolean; selfDeaf?: boolean; selfVideo?: boolean };

  MESSAGES_LOAD_START: { channelId: string };
  MESSAGES_LOAD_FAILED: { channelId: string };

  /** Newest message last. */
  MESSAGES_LOADED: {
    channelId: string;
    messages: Message[];
    position: HistoryPosition;
    hasMoreBefore: boolean;
    hasMoreAfter: boolean;
  };

  /** To show ones that were loaded before. */
  MESSAGES_SHOW_LOADED: { channelId: string; position: HistoryPosition; messageId?: string };

  /** They have to be loaded again. */
  MESSAGES_CLEAR: { channelId: string };

  MESSAGES_SCROLL: { channelId: string; isAtBottom: boolean };

  /** Only this client has the message, like one from Clyde about something that failed. */
  MESSAGE_CREATE_LOCAL: Message;

  /** The message is shown before Discord has it, with a nonce as its id. */
  MESSAGE_SEND_START: Message;

  /** `progress` goes from 0 to 1. */
  MESSAGE_UPLOAD_PROGRESS: { channelId: string; nonce: string; progress: number };

  /** Without an error when it was stopped because one before it failed. */
  MESSAGE_SEND_FAILED: { channelId: string; nonce: string; error?: SendError };

  /** AutoMod didn't like it. Null takes the notice away. */
  MESSAGE_BLOCKED: { channelId: string; messageId: string; blocked: BlockedByAutomod | null };
}

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
