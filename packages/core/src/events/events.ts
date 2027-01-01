import type { ConnectionState } from '@core/gateway';
import type { Profile, ProfileMetadata } from '@core/types';
import type { GuildEntryEvents } from './client/guildEntry';
import type { MemberClientEvents } from './client/members';
import type { MessageClientEvents } from './client/messages';
import type { RelationshipClientEvents } from './client/relationships';
import type { SettingsClientEvents } from './client/settings';
import type { Dispatcher } from './dispatcher';
import type { GatewayEvents } from './gatewayEvents';

/** `invalid-token` is when Discord ended the session, like after a password change. */
export type LogoutReason = 'user' | 'invalid-token';

/** Events that don't come from the gateway. Plugins can add their own with declaration merging. */
export interface ClientEvents
  extends MemberClientEvents, MessageClientEvents, RelationshipClientEvents, SettingsClientEvents {
export interface ClientEvents extends MemberClientEvents, MessageClientEvents, SettingsClientEvents {
export interface ClientEvents extends SettingsClientEvents, GuildEntryEvents {
export interface ClientEvents extends GuildEntryEvents, MemberClientEvents, MessageClientEvents, SettingsClientEvents {
  /** The token is new or was read from storage. */
  LOGIN: { token: string };

  LOGOUT: { reason: LogoutReason };

  /** `retryAt` is when the next try is, while there's a wait. */
  CONNECTION_STATE_CHANGE: { state: ConnectionState; retryAt?: number };

  /** Shows a server the way someone with only these roles sees it. Null goes back to the user's own. */
  VIEWED_ROLES_CHANGE: { guildId: string; roleIds: string[] | null };

  /** Without a server when it wasn't opened in one. */
  PROFILE_LOADED: { userId: string; guildId: string | null; profile: Profile };

  /** `status` is 0 when Discord couldn't be reached. */
  PROFILE_LOAD_FAILED: { userId: string; guildId: string | null; status: number };

  /** The user changed their own profile, or how it is in one server. */
  PROFILE_UPDATED: { userId: string; guildId: string | null; metadata: ProfileMetadata };

  /** The user isn't in the thread anymore. */
  THREAD_LEAVE: { channelId: string };

  /** A server went down. What's known of it stays. */
  GUILD_UNAVAILABLE: { guildId: string };

  /** The voice channel or call that this device should be in. Null leaves. */
  VOICE_CHANNEL_SELECT: { guildId: string | null; channelId: string | null };

  /** The user muted or deafened themselves, or turned their camera on or off. */
  VOICE_SELF_UPDATE: { selfMute?: boolean; selfDeaf?: boolean; selfVideo?: boolean };
}

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
