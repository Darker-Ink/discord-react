import type { ConnectionState } from '@core/gateway';
import type { GuildSettings } from '@core/types';
import type { ExpressionClientEvents } from './client/expressions';
import type { GameClientEvents } from './client/games';
import type { GiftClientEvents } from './client/gifts';
import type { GuildClientEvents } from './client/guilds';
import type { InteractionClientEvents } from './client/interactions';
import type { MemberClientEvents } from './client/members';
import type { MessageClientEvents } from './client/messages';
import type { AccountClientEvents } from './client/account';
import type { PrivateChannelClientEvents } from './client/privateChannels';
import type { ProfileClientEvents } from './client/profiles';
import type { RelationshipClientEvents } from './client/relationships';
import type { ScheduledMessageClientEvents } from './client/scheduledMessages';
import type { SearchClientEvents } from './client/search';
import type { ScheduledEventClientEvents } from './client/scheduledEvents';
import type { BillingClientEvents } from './client/billing';
import type { ServerPageClientEvents } from './client/serverPages';
import type { SettingsClientEvents } from './client/settings';
import type { VoiceClientEvents } from './client/voice';
import type { SpotifyClientEvents } from './client/spotify';
import type { UnreadClientEvents } from './client/unreads';
import type { Dispatcher } from './dispatcher';
import type { GatewayEvents } from './gatewayEvents';

/**
 * `invalid-token` is when Discord ended the session, like after a password change. `switch` is for another account on this
 * device, and the old one stays logged in.
 */
export type LogoutReason = 'user' | 'invalid-token' | 'switch';

/** Events that don't come from the gateway. Plugins can add their own with declaration merging. */
export interface ClientEvents
  extends
    ExpressionClientEvents,
    SpotifyClientEvents,
    GameClientEvents,
    GiftClientEvents,
    GuildClientEvents,
    InteractionClientEvents,
    MemberClientEvents,
    MessageClientEvents,
    AccountClientEvents,
    BillingClientEvents,
    PrivateChannelClientEvents,
    RelationshipClientEvents,
    ScheduledMessageClientEvents,
    SearchClientEvents,
    ScheduledEventClientEvents,
    ServerPageClientEvents,
    SettingsClientEvents,
    UnreadClientEvents,
    ProfileClientEvents,
    VoiceClientEvents {
  /** The token is new or was read from storage. */
  LOGIN: { token: string };

  LOGOUT: { reason: LogoutReason };

  /** `retryAt` is when the next try is, while there's a wait. */
  CONNECTION_STATE_CHANGE: { state: ConnectionState; retryAt?: number };

  /** Shows a server the way someone with only these roles sees it. Null goes back to the user's own. */
  VIEWED_ROLES_CHANGE: { guildId: string; roleIds: string[] | null };

  /** The user sees a server as if they just joined. What they do there then stays on this device. */
  NEW_MEMBER_VIEW_START: { guildId: string };

  NEW_MEMBER_VIEW_STOP: { guildId: string };

  /** In place of `USER_GUILD_SETTINGS_UPDATE` during that. */
  NEW_MEMBER_SETTINGS_CHANGE: { guildId: string; settings: GuildSettings };
}

export type AppEvents = GatewayEvents & ClientEvents;

export type AppDispatcher = Dispatcher<AppEvents>;
