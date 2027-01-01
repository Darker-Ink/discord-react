import type { RawPresence } from '@core/gateway/normalize';
import type { FriendSuggestion, Presence, Relationship, Session, User } from '@core/types';

export interface UserEvents {
  USER_UPDATE: User;
  PRESENCE_UPDATE: Presence;

  /** All friends who are online. */
  PRESENCES_REPLACE: RawPresence[];

  SESSIONS_REPLACE: Session[];

  /** `should_notify` is for a new friend request or friend. */
  RELATIONSHIP_ADD: Relationship & { user?: User; should_notify?: boolean };

  RELATIONSHIP_UPDATE: Partial<Relationship> & Pick<Relationship, 'id'>;
  RELATIONSHIP_REMOVE: Partial<Relationship> & Pick<Relationship, 'id'>;
  FRIEND_SUGGESTION_CREATE: FriendSuggestion;
  FRIEND_SUGGESTION_DELETE: { suggested_user_id: string };
  USER_NOTE_UPDATE: { id: string; note: string };
  USER_SETTINGS_PROTO_UPDATE: { settings: { type: number; proto: string }; partial?: boolean };
}
