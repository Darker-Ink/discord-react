import type { BadgeId } from '@core/constants';
import type { RawPresence } from '@core/gateway/normalize';
import type {
  ApplicationIdentity,
  BoostSlot,
  Entitlement,
  FriendSuggestion,
  GameRelationship,
  LibraryEntry,
  Presence,
  Relationship,
  SecurityKey,
  Session,
  User,
} from '@core/types';

export interface UserEvents {
  USER_UPDATE: User;

  /** This login has another id now. */
  AUTH_SESSION_CHANGE: { auth_session_id_hash?: string | null };

  AUTHENTICATOR_CREATE: SecurityKey & { type: number };
  AUTHENTICATOR_UPDATE: SecurityKey & { type: number };
  AUTHENTICATOR_DELETE: SecurityKey & { type: number };

  USER_REQUIRED_ACTION_UPDATE: { required_action: string | null };

  /** Something about the accounts on other services changed. It doesn't say what. */
  USER_CONNECTIONS_UPDATE: unknown;

  /** The user allowed a connection on the other service's page. */
  USER_CONNECTIONS_CALLBACK: { provider: string; code: string; state: string; openid_params?: unknown };

  /** The user allowed it for a link that goes both ways, where Discord's app on the other side gets access too. */
  USER_CONNECTIONS_LINK_CALLBACK: { provider: string; callback_code: string; callback_state: string };

  /** What an app or a game knows of someone changed. It doesn't have all of it. */
  USER_APPLICATION_IDENTITY_UPDATE: Pick<ApplicationIdentity, 'application_id'> & { user_id: string };

  USER_APPLICATION_IDENTITY_REMOVE: Pick<ApplicationIdentity, 'application_id'> & { user_id: string };

  /** The user got a badge or a level of one, or came closer to it. */
  USER_BADGE_STATE_UPDATE: { badge_id: BadgeId };

  /** Someone got something from their wishlist. */
  WISHLIST_ITEM_PURCHASED: { recipient_id: string; sku_id: string };

  PRESENCE_UPDATE: Presence;

  /** All friends who are online. */
  PRESENCES_REPLACE: RawPresence[];

  SESSIONS_REPLACE: Session[];

  /** `should_notify` is for a new friend request or friend. */
  RELATIONSHIP_ADD: Relationship & { user?: User; should_notify?: boolean };

  RELATIONSHIP_UPDATE: Partial<Relationship> & Pick<Relationship, 'id'>;
  RELATIONSHIP_REMOVE: Partial<Relationship> & Pick<Relationship, 'id'>;

  /** A new friend from a game, or a request. Also when a request was accepted. */
  GAME_RELATIONSHIP_ADD: GameRelationship & { user?: User };

  GAME_RELATIONSHIP_REMOVE: Pick<GameRelationship, 'id' | 'application_id'>;

  FRIEND_SUGGESTION_CREATE: FriendSuggestion;
  FRIEND_SUGGESTION_DELETE: { suggested_user_id: string };

  USER_PREMIUM_GUILD_SUBSCRIPTION_SLOT_CREATE: BoostSlot;
  USER_PREMIUM_GUILD_SUBSCRIPTION_SLOT_UPDATE: BoostSlot;

  /** Something about the payments changed, here or on another device. It has to be loaded again. */
  USER_PAYMENT_SOURCES_UPDATE: object;

  USER_SUBSCRIPTIONS_UPDATE: object;

  /** The user got something, or what they have changed. It may be a gift that they bought. */
  ENTITLEMENT_CREATE: Entitlement;

  ENTITLEMENT_UPDATE: Entitlement;
  ENTITLEMENT_DELETE: Entitlement;

  /** Someone accepted a gift. */
  GIFT_CODE_UPDATE: { code: string; uses: number };

  /** A game was added to the library, or its flags changed. */
  LIBRARY_APPLICATION_UPDATE: LibraryEntry;

  USER_NOTE_UPDATE: { id: string; note: string };
  USER_SETTINGS_PROTO_UPDATE: { settings: { type: number; proto: string }; partial?: boolean };
}
